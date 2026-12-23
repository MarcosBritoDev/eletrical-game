import { CheckCircle2, Link2 } from 'lucide-react';
import { evaluateMatchPairs } from '../evaluator';
import type { FoundationMatchLeftItem, FoundationMatchPairsConfig } from '../types';
import { useFoundationsStore } from '../useFoundationsStore';

function SymbolBadge({ kind }: { readonly kind: NonNullable<FoundationMatchLeftItem['symbolKind']> }) {
  switch (kind) {
    case 'BREAKER':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0">
          <line x1="18" y1="2" x2="18" y2="9" stroke="#fbbf24" strokeWidth="2.5" />
          <line x1="18" y1="19" x2="18" y2="26" stroke="#fbbf24" strokeWidth="2.5" />
          <line x1="18" y1="19" x2="11" y2="9" stroke="#fbbf24" strokeWidth="2.5" />
          <path d="M15 7 L21 11" stroke="#f87171" strokeWidth="2" />
        </svg>
      );
    case 'BUTTON':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0">
          <line x1="18" y1="2" x2="18" y2="9" stroke="#34d399" strokeWidth="2.5" />
          <line x1="18" y1="19" x2="18" y2="26" stroke="#34d399" strokeWidth="2.5" />
          <line x1="18" y1="19" x2="25" y2="9" stroke="#34d399" strokeWidth="2.5" />
          <line x1="8" y1="14" x2="21" y2="14" stroke="#34d399" strokeWidth="1.5" strokeDasharray="3 2" />
          <line x1="8" y1="9" x2="8" y2="19" stroke="#34d399" strokeWidth="2.5" />
        </svg>
      );
    case 'CONTACTOR':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0">
          <line x1="18" y1="1" x2="18" y2="6" stroke="#38bdf8" strokeWidth="2" />
          <rect x="9" y="6" width="18" height="16" fill="none" stroke="#38bdf8" strokeWidth="2" rx="1" />
          <line x1="18" y1="22" x2="18" y2="27" stroke="#38bdf8" strokeWidth="2" />
        </svg>
      );
    case 'THERMAL':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0">
          <line x1="18" y1="2" x2="18" y2="7" stroke="#f97316" strokeWidth="2" />
          <polyline points="18,7 12,11 24,15 12,19 18,22" fill="none" stroke="#f97316" strokeWidth="2.2" />
          <line x1="18" y1="22" x2="18" y2="26" stroke="#f97316" strokeWidth="2" />
        </svg>
      );
    case 'LAMP':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0">
          <circle cx="18" cy="14" r="9" fill="none" stroke="#facc15" strokeWidth="2" />
          <line x1="12" y1="8" x2="24" y2="20" stroke="#facc15" strokeWidth="2" />
          <line x1="24" y1="8" x2="12" y2="20" stroke="#facc15" strokeWidth="2" />
        </svg>
      );
    case 'MOTOR':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0">
          <circle cx="18" cy="14" r="10" fill="none" stroke="#a78bfa" strokeWidth="2" />
          <text x="18" y="18" textAnchor="middle" fill="#ddd6fe" fontSize="11" fontWeight="bold">
            M
          </text>
        </svg>
      );
    case 'CLAMP':
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0">
          <path d="M12 16 A6 6 0 1 1 24 16" fill="none" stroke="#fbbf24" strokeWidth="2.5" />
          <rect x="13" y="16" width="10" height="10" rx="2" fill="#1e293b" stroke="#fbbf24" strokeWidth="2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 36 28" className="h-7 w-9 shrink-0">
          <rect x="9" y="3" width="18" height="22" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
          <rect x="12" y="6" width="12" height="6" fill="#0284c7" />
          <circle cx="18" cy="18" r="3" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
        </svg>
      );
  }
}

interface MatchPairsLabProps {
  readonly config: FoundationMatchPairsConfig;
}

export function MatchPairsLab({ config }: MatchPairsLabProps) {
  const progress = useFoundationsStore((s) => s.progress);
  const selectMatchLeft = useFoundationsStore((s) => s.selectMatchLeft);
  const selectMatchRight = useFoundationsStore((s) => s.selectMatchRight);

  const evaluation = evaluateMatchPairs(config, progress);
  const usedRightIds = new Set(Object.values(progress.matchedPairs));

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-700/80 bg-slate-900/90 p-4 shadow-lg">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 font-mono text-[11px]">
        <span className="flex items-center gap-1.5 text-cyan-300">
          <Link2 className="h-3.5 w-3.5" />
          Clique na esquerda e depois no par correspondente da direita
        </span>
        <span className="text-slate-300">
          Pares: <strong className="text-emerald-300">{evaluation.matchedCount}</strong>/
          {evaluation.total}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Coluna Esquerda */}
        <div className="space-y-2">
          <div className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            Item / Símbolo
          </div>
          {config.leftItems.map((item) => {
            const matched = Boolean(progress.matchedPairs[item.id]);
            const selected = progress.selectedLeftId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={matched}
                onClick={() => selectMatchLeft(item.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition ${
                  matched
                    ? 'border-emerald-600/60 bg-emerald-950/35 text-emerald-100 opacity-85'
                    : selected
                      ? 'border-cyan-400 bg-cyan-950/50 text-white ring-1 ring-cyan-400/60'
                      : 'border-slate-700 bg-slate-800/80 text-slate-100 hover:border-slate-500'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {item.colorSwatch && (
                    <span className="flex h-6 w-6 shrink-0 overflow-hidden rounded-md border border-slate-500">
                      <span
                        className="h-full flex-1"
                        style={{ backgroundColor: item.colorSwatch }}
                      />
                      {item.secondarySwatch && (
                        <span
                          className="h-full flex-1"
                          style={{ backgroundColor: item.secondarySwatch }}
                        />
                      )}
                    </span>
                  )}
                  {item.symbolKind && <SymbolBadge kind={item.symbolKind} />}
                  {item.badge && !item.symbolKind && (
                    <span className="rounded border border-slate-600 bg-slate-950 px-2 py-0.5 font-mono text-xs font-bold text-amber-300">
                      {item.badge}
                    </span>
                  )}
                  <div className="min-w-0">
                    <div className="truncate font-mono text-xs font-bold">{item.label}</div>
                    {item.detail && (
                      <div className="truncate text-[10px] text-slate-400">{item.detail}</div>
                    )}
                  </div>
                </div>
                {matched && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
              </button>
            );
          })}
        </div>

        {/* Coluna Direita */}
        <div className="space-y-2">
          <div className="font-mono text-[10px] font-bold tracking-wider text-slate-400 uppercase">
            Significado / Função
          </div>
          {config.rightItems.map((item) => {
            const matched = usedRightIds.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                disabled={matched}
                onClick={() => selectMatchRight(item.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition ${
                  matched
                    ? 'border-emerald-600/60 bg-emerald-950/35 text-emerald-100 opacity-85'
                    : progress.selectedLeftId
                      ? 'border-slate-600 bg-slate-800/80 text-slate-100 hover:border-cyan-400 hover:bg-slate-800'
                      : 'border-slate-700 bg-slate-800/50 text-slate-300'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold">{item.label}</div>
                  {item.detail && (
                    <div className="truncate text-[10px] text-slate-400">{item.detail}</div>
                  )}
                </div>
                {matched && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
