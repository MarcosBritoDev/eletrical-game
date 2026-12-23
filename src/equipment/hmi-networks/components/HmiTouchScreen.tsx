import { AlertTriangle, Bell, Monitor, Power, Wifi, WifiOff } from 'lucide-react';
import { getTagValue } from '../solver';
import { AVAILABLE_TAGS } from '../types';
import { useHmiStore } from '../useHmiStore';

export function HmiTouchScreen() {
  const sim = useHmiStore((s) => s.sim);
  const level = useHmiStore((s) => s.level);
  const pressHmiButton = useHmiStore((s) => s.pressHmiButton);
  const setNumericTag = useHmiStore((s) => s.setNumericTag);
  const acknowledgeAlarm = useHmiStore((s) => s.acknowledgeAlarm);
  const updateElementTag = useHmiStore((s) => s.updateElementTag);

  const online = sim.diagnostics.hmiOnline;

  return (
    <div className="flex flex-col gap-2.5">
      {/* Moldura da IHM Touch */}
      <section className="rounded-xl border-2 border-slate-600 bg-slate-900 p-3 shadow-lg">
        <div className="mb-2.5 flex items-center justify-between border-b border-slate-800 pb-2">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-indigo-300">
            <Monitor className="h-4 w-4" />
            IHM TOUCH 7&quot; — PAINEL DO OPERADOR
          </div>
          <span
            className={`flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-bold ${
              online
                ? 'border-emerald-500/70 bg-emerald-950/70 text-emerald-300'
                : 'border-rose-500/80 bg-rose-950/80 text-rose-300'
            }`}
          >
            {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
            {online ? 'ONLINE' : 'OFFLINE (###)'}
          </span>
        </div>

        {/* Tela interna */}
        <div className="min-h-[190px] space-y-2.5 rounded-lg border border-slate-700 bg-slate-950 p-3">
          {sim.elements.length === 0 && (
            <div className="py-10 text-center font-mono text-[11px] text-slate-500">
              Esta fase foca no barramento serial RS-485 (veja o mapa à direita).
            </div>
          )}

          {sim.elements.map((el) => {
            const val = getTagValue(sim.tags, el.boundTag);

            if (el.kind === 'HMI_BUTTON') {
              const on = online && val === true;
              return (
                <div key={el.id} className="space-y-1">
                  <button
                    type="button"
                    onClick={() => pressHmiButton(el.id)}
                    className={`flex w-full items-center justify-between rounded-lg border-2 px-4 py-3 font-mono text-xs font-bold transition ${
                      !online
                        ? 'border-slate-700 bg-slate-900 text-slate-500'
                        : on
                          ? 'border-emerald-400 bg-emerald-700 text-white'
                          : 'border-indigo-500 bg-indigo-950/70 text-indigo-100 hover:bg-indigo-900'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Power className="h-4 w-4" />
                      {el.label}
                    </span>
                    <span className="text-[10px] opacity-80">
                      {online ? `${el.boundTag}: ${on ? '1' : '0'}` : '###'}
                    </span>
                  </button>
                  {level.showTagBindingEditor && (
                    <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400">
                      <span>TAG:</span>
                      <select
                        value={el.boundTag}
                        onChange={(e) => updateElementTag(el.id, e.target.value)}
                        className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-200"
                      >
                        {AVAILABLE_TAGS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              );
            }

            if (el.kind === 'HMI_INDICATOR') {
              const on = online && val === true;
              return (
                <div key={el.id} className="space-y-1">
                  <div className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 font-mono text-xs">
                    <span className="text-slate-200">{el.label}</span>
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                        !online
                          ? 'border-rose-500/70 bg-rose-950/70 text-rose-300'
                          : on
                            ? 'border-emerald-400 bg-emerald-600 text-white'
                            : 'border-slate-700 bg-slate-800 text-slate-400'
                      }`}
                    >
                      {!online ? '###' : on ? 'LIGADO' : 'PARADO'}
                    </span>
                  </div>
                  {level.showTagBindingEditor && (
                    <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400">
                      <span>TAG:</span>
                      <select
                        value={el.boundTag}
                        onChange={(e) => updateElementTag(el.id, e.target.value)}
                        className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-slate-200"
                      >
                        {AVAILABLE_TAGS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              );
            }

            if (el.kind === 'HMI_NUMERIC_INPUT') {
              return (
                <div key={el.id} className="space-y-1 rounded-lg border border-slate-700 bg-slate-900/80 p-2.5 font-mono">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-200">{el.label}</span>
                    {online ? (
                      <input
                        type="number"
                        value={typeof val === 'number' ? val : 0}
                        onChange={(e) => setNumericTag(el.boundTag, Number(e.target.value))}
                        className="w-24 rounded border border-indigo-500 bg-slate-950 px-2 py-1 text-right text-sm font-bold text-indigo-300"
                      />
                    ) : (
                      <span className="rounded bg-rose-950 px-2 py-0.5 font-bold text-rose-300">###</span>
                    )}
                  </div>
                  {level.showTagBindingEditor && (
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <span>TAG:</span>
                      <select
                        value={el.boundTag}
                        onChange={(e) => updateElementTag(el.id, e.target.value)}
                        className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-slate-200"
                      >
                        {AVAILABLE_TAGS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              );
            }

            if (el.kind === 'HMI_NUMERIC_DISPLAY') {
              return (
                <div key={el.id} className="space-y-1 rounded-lg border border-slate-700 bg-slate-900/80 p-2.5 font-mono">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-300">{el.label}</span>
                    <span
                      className={`text-lg font-bold ${
                        online ? 'text-cyan-300' : 'text-rose-400'
                      }`}
                    >
                      {online ? String(val ?? 0) : '###'}
                    </span>
                  </div>
                  {level.showTagBindingEditor && (
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <span>TAG:</span>
                      <select
                        value={el.boundTag}
                        onChange={(e) => updateElementTag(el.id, e.target.value)}
                        className="rounded border border-slate-700 bg-slate-950 px-2 py-0.5 text-slate-200"
                      >
                        {AVAILABLE_TAGS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              );
            }

            // HMI_ALARM_BANNER
            const alarmActive = online && val === true;
            return (
              <div
                key={el.id}
                className={`flex items-center justify-between gap-2 rounded-lg border p-2.5 font-mono text-[10px] ${
                  alarmActive
                    ? 'border-rose-500 bg-rose-950/70 text-rose-100'
                    : 'border-slate-700 bg-slate-900/60 text-slate-400'
                }`}
              >
                <span className="flex items-center gap-1.5 font-bold">
                  {alarmActive ? (
                    <AlertTriangle className="h-4 w-4 text-rose-400" />
                  ) : (
                    <Bell className="h-4 w-4 text-slate-500" />
                  )}
                  {!online
                    ? '### SEM COMUNICAÇÃO'
                    : alarmActive
                      ? `ALARME: ${el.label}`
                      : 'Sem alarmes ativos'}
                </span>
                <button
                  type="button"
                  onClick={acknowledgeAlarm}
                  className="rounded border border-indigo-400 bg-indigo-700 px-2 py-1 font-bold text-white hover:bg-indigo-600"
                >
                  ACK
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Tabela compacta de Tags do CLP */}
      <section className="rounded-xl border border-slate-700 bg-slate-900/90 p-3 shadow">
        <h3 className="mb-2 border-b border-slate-800 pb-1 font-mono text-[11px] font-bold text-slate-200 uppercase">
          Tabela de Tags do CLP
        </h3>
        <div className="grid grid-cols-2 gap-1.5 font-mono text-[10px] sm:grid-cols-3">
          {sim.tags.map((t) => (
            <div
              key={t.address}
              className="flex items-center justify-between rounded border border-slate-800 bg-slate-950/80 px-2 py-1"
            >
              <div>
                <div className="font-bold text-indigo-300">{t.address}</div>
                <div className="text-[8px] text-slate-500">{t.name}</div>
              </div>
              <span
                className={`font-bold ${
                  t.value === true
                    ? 'text-emerald-300'
                    : t.value === false
                      ? 'text-slate-500'
                      : 'text-cyan-300'
                }`}
              >
                {typeof t.value === 'boolean' ? (t.value ? '1' : '0') : t.value}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
