import { ArrowRight, CheckCircle2, X } from 'lucide-react';
import { LEGACY_LEVELS as LEVELS } from '../levels/legacy';
import { useSimulatorStore } from '../store/useSimulatorStore';

export function SuccessModal() {
  const {
    showSuccessModal,
    setShowSuccessModal,
    currentLevelId,
    loadLevel,
    getCurrentLevel,
  } = useSimulatorStore();

  if (!showSuccessModal) return null;

  const level = getCurrentLevel();
  const currentIdx = LEVELS.findIndex((l) => l.id === currentLevelId);
  const nextLevel = LEVELS[currentIdx + 1];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-emerald-500/50 p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <p className="text-[11px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
                Fase {level.number} Concluída
              </p>
              <h3 className="text-lg font-bold text-slate-100 leading-tight">
                {level.title}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowSuccessModal(false)}
            className="text-slate-400 hover:text-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="mt-4 text-sm text-slate-300 leading-relaxed">
          {level.successMessage}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={() => setShowSuccessModal(false)}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
          >
            Continuar testando
          </button>
          {nextLevel && (
            <button
              type="button"
              onClick={() => loadLevel(nextLevel.id)}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              Ir para Fase {nextLevel.number}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
