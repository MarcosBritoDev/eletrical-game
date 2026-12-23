import { Link2, RotateCw, Trash2, Zap } from 'lucide-react';
import {
  MOTOR_CLOSING_LABELS,
  MOTOR_IEC_TO_NUMERIC,
  type MotorClosingType,
  type MotorTerminalId,
  type SupplyPhaseId,
} from '../types';
import { useMotorsStore } from '../useMotorsStore';

const TERMINAL_POS_6: Readonly<Record<string, { x: number; y: number }>> = {
  W2: { x: 110, y: 70 },
  U2: { x: 240, y: 70 },
  V2: { x: 370, y: 70 },
  U1: { x: 110, y: 175 },
  V1: { x: 240, y: 175 },
  W1: { x: 370, y: 175 },
  PE: { x: 455, y: 122 },
};

const TERMINAL_POS_12: Readonly<Record<string, { x: number; y: number }>> = {
  W2: { x: 75, y: 55 },
  U2: { x: 165, y: 55 },
  V2: { x: 255, y: 55 },
  W4: { x: 345, y: 55 },
  U1: { x: 75, y: 125 },
  V1: { x: 165, y: 125 },
  W1: { x: 255, y: 125 },
  U4: { x: 345, y: 125 },
  U3: { x: 75, y: 195 },
  V3: { x: 165, y: 195 },
  W3: { x: 255, y: 195 },
  V4: { x: 345, y: 195 },
  PE: { x: 450, y: 125 },
};

const SUPPLY_COLORS: Readonly<Record<SupplyPhaseId, string>> = {
  L1: '#f97316',
  L2: '#94a3b8',
  L3: '#a16207',
  PE: '#22c55e',
};

const INSPECT_TARGETS = [
  { id: 'U1-U2', label: 'Bobina U1–U2', desc: '1ª bobina interna do estator' },
  { id: 'V1-V2', label: 'Bobina V1–V2', desc: '2ª bobina interna defasada em 120°' },
  { id: 'W1-W2', label: 'Bobina W1–W2', desc: '3ª bobina interna defasada em 240°' },
  { id: 'PE', label: 'Carcaça (PE)', desc: 'Aterramento metálico de proteção' },
] as const;

export function MotorTerminalBox() {
  const sim = useMotorsStore((s) => s.sim);
  const level = useMotorsStore((s) => s.level);
  const instrumentMode = useMotorsStore((s) => s.instrumentMode);
  const pendingTerminal = useMotorsStore((s) => s.pendingTerminal);
  const probeA = useMotorsStore((s) => s.probeA);
  const numericLabels = useMotorsStore((s) => s.numericLabels);
  const selectedSupplyPhase = useMotorsStore((s) => s.selectedSupplyPhase);

  const clickTerminal = useMotorsStore((s) => s.clickTerminal);
  const removeBridge = useMotorsStore((s) => s.removeBridge);
  const clearBridges = useMotorsStore((s) => s.clearBridges);
  const applyQuickClosing = useMotorsStore((s) => s.applyQuickClosing);
  const swapPhasesL1L3 = useMotorsStore((s) => s.swapPhasesL1L3);
  const togglePeGround = useMotorsStore((s) => s.togglePeGround);
  const toggleNumericLabels = useMotorsStore((s) => s.toggleNumericLabels);
  const inspectItem = useMotorsStore((s) => s.inspectItem);
  const setSelectedSupplyPhase = useMotorsStore((s) => s.setSelectedSupplyPhase);

  const posMap = sim.terminalCount === 6 ? TERMINAL_POS_6 : TERMINAL_POS_12;
  const terminalList = Object.keys(posMap) as MotorTerminalId[];

  const quickClosings: MotorClosingType[] =
    sim.terminalCount === 6 ? ['Y', 'DELTA'] : ['DD', 'YY', 'DELTA_SERIE', 'Y_SERIE'];

  const getLabel = (t: MotorTerminalId) => {
    if (t === 'PE') return 'PE';
    const num = MOTOR_IEC_TO_NUMERIC[t];
    return numericLabels ? `${num} (${t})` : `${t}/${num}`;
  };

  const getSupplyBadges = (t: MotorTerminalId): SupplyPhaseId[] => {
    const out: SupplyPhaseId[] = [];
    if (sim.supply.L1 === t) out.push('L1');
    if (sim.supply.L2 === t) out.push('L2');
    if (sim.supply.L3 === t) out.push('L3');
    if (t === 'PE' && sim.supply.PE) out.push('PE');
    return out;
  };

  const activeHint =
    instrumentMode === 'BRIDGE'
      ? pendingTerminal
        ? `Clique no 2º borne para criar/remover ponte com ${pendingTerminal}`
        : 'Clique em dois bornes para criar ou remover uma ponte metálica'
      : instrumentMode === 'FEED'
        ? `Clique em um borne para conectar ${selectedSupplyPhase}`
        : probeA
          ? `Ponta 1 em ${probeA} — clique no 2º borne para medir (${instrumentMode})`
          : `Clique em dois bornes para medir com ${instrumentMode}`;

  return (
    <section className="flex flex-1 flex-col rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
      {/* Barra superior da caixa de ligação */}
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <div>
          <h2 className="font-mono text-xs font-bold text-slate-100 uppercase">
            Caixa de Ligação ({sim.terminalCount} Pontas)
          </h2>
          <p className="font-mono text-[10px] text-slate-400">{activeHint}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
          <button
            type="button"
            onClick={toggleNumericLabels}
            className="rounded border border-slate-700 bg-slate-800 px-2 py-1 text-slate-200 hover:bg-slate-700"
          >
            {numericLabels ? 'Padrão: 1–12' : 'Padrão: IEC/1–12'}
          </button>
          <button
            type="button"
            onClick={swapPhasesL1L3}
            className="flex items-center gap-1 rounded border border-sky-700/70 bg-sky-950/60 px-2 py-1 text-sky-200 hover:bg-sky-900/60"
          >
            <RotateCw className="h-3 w-3" />
            Inverter L1 ↔ L3
          </button>
          <button
            type="button"
            onClick={togglePeGround}
            className={`rounded border px-2 py-1 font-bold ${
              sim.supply.PE
                ? 'border-emerald-500 bg-emerald-950/70 text-emerald-300'
                : 'border-slate-700 bg-slate-800 text-slate-400'
            }`}
          >
            PE: {sim.supply.PE ? 'ATERRADO' : 'SOLTO'}
          </button>
          <button
            type="button"
            onClick={clearBridges}
            className="flex items-center gap-1 rounded border border-rose-800/70 bg-rose-950/50 px-2 py-1 text-rose-200 hover:bg-rose-900/50"
          >
            <Trash2 className="h-3 w-3" />
            Abrir Pontes
          </button>
        </div>
      </div>

      {/* Seleção de fase no modo FEED */}
      {instrumentMode === 'FEED' && (
        <div className="mb-2 flex items-center gap-2 font-mono text-[10px]">
          <span className="text-slate-400">Cabo da Rede:</span>
          {(['L1', 'L2', 'L3', 'PE'] as const).map((ph) => (
            <button
              key={ph}
              type="button"
              onClick={() => setSelectedSupplyPhase(ph)}
              className={`rounded border px-2 py-0.5 font-bold ${
                selectedSupplyPhase === ph
                  ? 'border-orange-400 bg-orange-950/80 text-orange-200'
                  : 'border-slate-700 bg-slate-800 text-slate-300'
              }`}
            >
              {ph}
            </button>
          ))}
        </div>
      )}

      {/* Fechamento rápido (quando habilitado na fase) */}
      {level.allowQuickClosingToggle && (
        <div className="mb-2 flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
          <span className="text-slate-400">Fechamento rápido:</span>
          {quickClosings.map((closing) => (
            <button
              key={closing}
              type="button"
              onClick={() => applyQuickClosing(closing)}
              className={`rounded border px-2 py-1 font-bold transition ${
                sim.detectedClosing === closing
                  ? 'border-orange-400 bg-orange-600 text-white'
                  : 'border-slate-700 bg-slate-800 text-slate-200 hover:border-orange-500/60'
              }`}
            >
              {MOTOR_CLOSING_LABELS[closing]}
            </button>
          ))}
        </div>
      )}

      {/* SVG interativo da caixa de ligação */}
      <div className="relative flex min-h-[245px] flex-1 items-center justify-center overflow-hidden rounded-lg border border-slate-800 bg-slate-950/90 p-2">
        <svg viewBox="0 0 510 250" className="h-full max-h-[300px] w-full max-w-[680px]">
          {/* Moldura da caixa */}
          <rect
            x="22"
            y="22"
            width="466"
            height="206"
            rx="14"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="2.5"
          />
          <text x="38" y="40" fill="#64748b" fontSize="9" fontFamily="monospace">
            PLACA DE BORNES • {sim.detectedClosing ? MOTOR_CLOSING_LABELS[sim.detectedClosing] : 'ABERTO / SEM FECHAMENTO'}
          </text>

          {/* Pontes metálicas (jumpers) */}
          {sim.bridges.map((br) => {
            const pA = posMap[br.a];
            const pB = posMap[br.b];
            if (!pA || !pB) return null;
            return (
              <g
                key={br.id}
                onClick={() => removeBridge(br.id)}
                className="cursor-pointer"
              >
                <line
                  x1={pA.x}
                  y1={pA.y}
                  x2={pB.x}
                  y2={pB.y}
                  stroke="#fbbf24"
                  strokeWidth="8"
                  strokeLinecap="round"
                  opacity="0.92"
                />
                <line
                  x1={pA.x}
                  y1={pA.y}
                  x2={pB.x}
                  y2={pB.y}
                  stroke="#fef3c7"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              </g>
            );
          })}

          {/* Bornes */}
          {terminalList.map((t) => {
            const p = posMap[t];
            const isPe = t === 'PE';
            const isSelected = pendingTerminal === t || probeA === t;
            const badges = getSupplyBadges(t);
            const r = sim.terminalCount === 6 ? 21 : 18;
            return (
              <g
                key={t}
                onClick={() => clickTerminal(t)}
                className="cursor-pointer"
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={r + 4}
                  fill={isSelected ? 'rgba(249,115,22,0.28)' : 'transparent'}
                  stroke={isSelected ? '#fb923c' : 'transparent'}
                  strokeWidth="2"
                />
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={r}
                  fill={isPe ? '#14532d' : '#1e293b'}
                  stroke={isPe ? '#22c55e' : '#94a3b8'}
                  strokeWidth="2.5"
                />
                <circle cx={p.x} cy={p.y} r="5" fill="#cbd5e1" />
                <text
                  x={p.x}
                  y={p.y + r + 13}
                  textAnchor="middle"
                  fill={isPe ? '#86efac' : '#e2e8f0'}
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {getLabel(t)}
                </text>
                {badges.map((b, i) => (
                  <g key={b} transform={`translate(${p.x - 18 + i * 24}, ${p.y - r - 18})`}>
                    <rect
                      width="22"
                      height="13"
                      rx="3"
                      fill={SUPPLY_COLORS[b]}
                    />
                    <text
                      x="11"
                      y="9.5"
                      textAnchor="middle"
                      fill="#0f172a"
                      fontSize="8"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {b}
                    </text>
                  </g>
                ))}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Status elétrico da simulação */}
      <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-[10px] sm:grid-cols-4">
        <div className="rounded border border-slate-800 bg-slate-950/70 px-2 py-1.5">
          <div className="text-[9px] text-slate-500">FECHAMENTO</div>
          <div className="font-bold text-orange-300">
            {sim.detectedClosing ? MOTOR_CLOSING_LABELS[sim.detectedClosing] : 'Indefinido'}
          </div>
        </div>
        <div className="rounded border border-slate-800 bg-slate-950/70 px-2 py-1.5">
          <div className="text-[9px] text-slate-500">TENSÃO / BOBINA</div>
          <div
            className={`font-bold ${
              sim.coilVoltageV && sim.coilVoltageV > sim.nameplate.nominalCoilVoltageV * 1.15
                ? 'text-rose-400'
                : 'text-emerald-300'
            }`}
          >
            {sim.coilVoltageV ? `${sim.coilVoltageV} V` : '--'}
          </div>
        </div>
        <div className="rounded border border-slate-800 bg-slate-950/70 px-2 py-1.5">
          <div className="text-[9px] text-slate-500">EIXO / GIRO</div>
          <div className="flex items-center gap-1 font-bold text-sky-300">
            {sim.isEnergized && sim.rotation !== 'STOPPED' ? (
              <>
                <Zap className="h-3 w-3 text-emerald-400" />
                {sim.rotation === 'CW' ? 'HORÁRIO (CW)' : 'ANTI-HOR. (CCW)'}
              </>
            ) : (
              'PARADO'
            )}
          </div>
        </div>
        <div className="rounded border border-slate-800 bg-slate-950/70 px-2 py-1.5">
          <div className="text-[9px] text-slate-500">CORRENTE / TEMP</div>
          <div className="font-bold text-slate-200">
            {sim.currentA.toFixed(1)} A • {sim.temperatureC}°C
          </div>
        </div>
      </div>

      {/* Inspeção rápida M0 L00 */}
      {level.showInspectionTargets && (
        <div className="mt-2 rounded-lg border border-orange-800/60 bg-orange-950/20 p-2">
          <div className="mb-1.5 font-mono text-[10px] font-bold text-orange-300 uppercase">
            Inspeção Interna da Caixa (Clique em cada item):
          </div>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
            {INSPECT_TARGETS.map((item) => {
              const done = sim.inspectedItems.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => inspectItem(item.id)}
                  className={`rounded border px-2 py-1.5 text-left font-mono text-[10px] transition ${
                    done
                      ? 'border-emerald-500 bg-emerald-950/60 text-emerald-200'
                      : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-orange-400'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    {item.label}
                    <Link2 className="h-3 w-3 opacity-60" />
                  </div>
                  <div className="text-[9px] text-slate-400">{item.desc}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
