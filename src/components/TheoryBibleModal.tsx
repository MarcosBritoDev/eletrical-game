import { useEffect, useMemo, useState } from 'react';
import {
  BookOpenText,
  CheckCircle2,
  Lightbulb,
  Search,
  X,
  XCircle,
} from 'lucide-react';
import { THEORY_ENTRIES } from '../modes/inspection-desk/theoryCatalog';
import { RULE_CATEGORY_LABELS, type RuleCategory } from '../modes/inspection-desk/types';

interface TheoryBibleModalProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly initialCategory?: RuleCategory | 'ALL';
}

const ALL_CATEGORIES: readonly RuleCategory[] = [
  'NR10',
  'MOTORS',
  'SENSORS',
  'VFD',
  'PLC',
  'PNEUMATICS',
  'SAFETY',
  'NETWORKS',
  'PID',
];

export function TheoryBibleModal({
  open,
  onClose,
  initialCategory = 'ALL',
}: TheoryBibleModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<RuleCategory | 'ALL'>(initialCategory);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const filteredEntries = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return THEORY_ENTRIES.filter((entry) => {
      if (selectedCategory !== 'ALL' && entry.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      return (
        entry.title.toLowerCase().includes(normalizedQuery) ||
        entry.whatItIs.toLowerCase().includes(normalizedQuery) ||
        entry.howToCheck.toLowerCase().includes(normalizedQuery) ||
        entry.tip.toLowerCase().includes(normalizedQuery) ||
        RULE_CATEGORY_LABELS[entry.category].toLowerCase().includes(normalizedQuery)
      );
    });
  }, [selectedCategory, query]);

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Teoria e Bíblia Técnica"
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-2xl"
      >
        {/* Cabeçalho */}
        <header className="flex items-center justify-between gap-3 border-b border-slate-800 bg-slate-950/80 px-4 py-2.5">
          <div className="flex items-center gap-2">
            <BookOpenText className="h-4 w-4 text-sky-400" />
            <div>
              <h2 className="font-mono text-xs font-bold tracking-wider text-slate-100 uppercase">
                Bíblia Técnica — Teoria &amp; Guia de Inspeção
              </h2>
              <p className="text-[10px] text-slate-400">
                Consulte o que cada item significa e como saber se a O.S. está certa ou errada (o cronômetro fica pausado)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded border border-slate-700 bg-slate-800 p-1.5 text-slate-300 transition hover:bg-slate-700 hover:text-white"
            aria-label="Fechar teoria"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Busca + Filtros de Categoria */}
        <div className="space-y-2 border-b border-slate-800 bg-slate-900/95 px-4 py-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar termo (ex.: LOTO, megômetro, PNP, P401, EDM, 120 Ω, 4–20 mA)..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 py-1.5 pr-3 pl-8 font-mono text-[11px] text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1 font-mono text-[9px]">
            <button
              type="button"
              onClick={() => setSelectedCategory('ALL')}
              className={`rounded-full border px-2.5 py-0.5 font-bold transition ${
                selectedCategory === 'ALL'
                  ? 'border-sky-500/80 bg-sky-950/70 text-sky-200'
                  : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200'
              }`}
            >
              Todas ({THEORY_ENTRIES.length})
            </button>
            {ALL_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full border px-2.5 py-0.5 font-bold transition ${
                  selectedCategory === category
                    ? 'border-sky-500/80 bg-sky-950/70 text-sky-200'
                    : 'border-slate-700 bg-slate-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                {RULE_CATEGORY_LABELS[category]}
              </button>
            ))}
          </div>
        </div>

        {/* Lista de Cards de Teoria */}
        <div className="flex-1 overflow-y-auto p-4">
          {filteredEntries.length === 0 ? (
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-6 text-center text-xs text-slate-400">
              Nenhum tópico encontrado para &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filteredEntries.map((entry) => (
                <article
                  key={entry.id}
                  className="flex flex-col rounded-lg border border-slate-700/80 bg-slate-950/70 p-3"
                >
                  <div className="mb-1.5 flex items-start justify-between gap-2">
                    <h3 className="font-mono text-xs font-bold text-slate-100">{entry.title}</h3>
                    <span className="shrink-0 rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 font-mono text-[8px] font-bold text-sky-300">
                      {RULE_CATEGORY_LABELS[entry.category]}
                    </span>
                  </div>

                  <p className="mb-2 text-[11px] leading-relaxed text-slate-300">
                    {entry.whatItIs}
                  </p>

                  <p className="mb-2 text-[10px] leading-snug text-slate-400">
                    <strong className="font-mono text-slate-200">Como conferir: </strong>
                    {entry.howToCheck}
                  </p>

                  <div className="mb-2 grid grid-cols-1 gap-1.5">
                    <div className="flex items-start gap-1.5 rounded border border-emerald-700/50 bg-emerald-950/35 px-2 py-1 text-[10px] text-emerald-200">
                      <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-emerald-400" />
                      <span>
                        <strong>Certo:</strong> {entry.okExample}
                      </span>
                    </div>
                    <div className="flex items-start gap-1.5 rounded border border-rose-700/50 bg-rose-950/35 px-2 py-1 text-[10px] text-rose-200">
                      <XCircle className="mt-0.5 h-3 w-3 shrink-0 text-rose-400" />
                      <span>
                        <strong>Errado:</strong> {entry.wrongExample}
                      </span>
                    </div>
                  </div>

                  <div className="mt-auto flex items-start gap-1.5 rounded border border-amber-500/30 bg-amber-950/25 px-2 py-1 text-[10px] text-amber-200">
                    <Lightbulb className="mt-0.5 h-3 w-3 shrink-0 text-amber-400" />
                    <span>{entry.tip}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
