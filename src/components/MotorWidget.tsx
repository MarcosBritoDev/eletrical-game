import type { IecMotorComponent } from '../engine/types';
import { useIndustrialStore } from '../store/useIndustrialStore';

const STATE_META: Record<
  IecMotorComponent['state'],
  { label: string; badgeClass: string; rotorClass: string }
> = {
  STOPPED: {
    label: 'PARADO',
    badgeClass: 'border-slate-600 bg-slate-800 text-slate-300',
    rotorClass: '',
  },
  RUNNING_CW: {
    label: 'HORÁRIO (CW)',
    badgeClass: 'border-emerald-600 bg-emerald-950/80 text-emerald-300',
    rotorClass: 'rotor-cw',
  },
  RUNNING_CCW: {
    label: 'ANTI-HORÁRIO (CCW)',
    badgeClass: 'border-sky-600 bg-sky-950/80 text-sky-300',
    rotorClass: 'rotor-ccw',
  },
  SINGLE_PHASING: {
    label: 'FALTA DE FASE',
    badgeClass: 'border-amber-500 bg-amber-950/90 text-amber-300',
    rotorClass: 'rotor-cw',
  },
  SHORT_CIRCUIT: {
    label: 'CURTO-CIRCUITO',
    badgeClass: 'border-red-500 bg-red-950/90 text-red-300',
    rotorClass: '',
  },
};

export function MotorWidget() {
  const motor = useIndustrialStore((s) =>
    s.sim.components.find((c): c is IecMotorComponent => c.kind === 'MOTOR' && c.id === 'M1')
  );

  if (!motor) {
    return null;
  }

  const meta = STATE_META[motor.state];
  const isFault = motor.state === 'SINGLE_PHASING' || motor.state === 'SHORT_CIRCUIT';

  return (
    <section
      className={`rounded-lg border p-2.5 shadow transition ${
        isFault
          ? 'border-red-500/80 bg-red-950/30 motor-shake'
          : 'border-slate-700 bg-slate-800/90'
      }`}
    >
      <div className="mb-2 flex items-center justify-between border-b border-slate-700 pb-1.5">
        <h2 className="font-mono text-[11px] font-bold tracking-wider text-slate-200 uppercase">
          Motor {motor.id} (3~)
        </h2>
        <span className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${meta.badgeClass}`}>
          {meta.label}
        </span>
      </div>

      <div className="flex items-center gap-3">
        {/* SVG do rotor / ventoinha */}
        <svg viewBox="0 0 100 100" className="h-24 w-24 shrink-0">
          <circle cx={50} cy={50} r={44} fill="#1e293b" stroke="#64748b" strokeWidth={3} />
          <circle
            cx={50}
            cy={50}
            r={37}
            fill="#0f172a"
            stroke={isFault ? '#ef4444' : motor.state === 'STOPPED' ? '#475569' : '#22c55e'}
            strokeWidth={2}
            strokeDasharray="6 3"
          />

          <g className={meta.rotorClass} style={{ transformOrigin: '50px 50px' }}>
            {[0, 60, 120, 180, 240, 300].map((angle) => (
              <rect
                key={angle}
                x={47}
                y={16}
                width={6}
                height={34}
                rx={2}
                fill={isFault ? '#f87171' : '#94a3b8'}
                transform={`rotate(${angle} 50 50)`}
              />
            ))}
            <circle cx={50} cy={50} r={11} fill="#334155" stroke="#cbd5e1" strokeWidth={2} />
            <circle cx={50} cy={50} r={3.5} fill="#0f172a" />
          </g>
        </svg>

        <div className="min-w-0 flex-1 space-y-1.5 font-mono">
          <div className="rounded border border-slate-700 bg-slate-900/80 px-2 py-1">
            <div className="text-[10px] text-slate-400">CORRENTE</div>
            <div className={`text-sm font-bold ${isFault ? 'text-amber-300' : 'text-slate-100'}`}>
              {motor.currentA.toFixed(1)} A
              <span className="ml-1 text-[10px] font-normal text-slate-400">
                / {motor.nominalCurrentA.toFixed(1)} A nom.
              </span>
            </div>
          </div>

          <div className="rounded border border-slate-700 bg-slate-900/80 px-2 py-1 text-[10px] text-slate-300">
            U: {motor.connectedPhases.U.join(',') || '—'} | V:{' '}
            {motor.connectedPhases.V.join(',') || '—'} | W:{' '}
            {motor.connectedPhases.W.join(',') || '—'}
          </div>
        </div>
      </div>
    </section>
  );
}
