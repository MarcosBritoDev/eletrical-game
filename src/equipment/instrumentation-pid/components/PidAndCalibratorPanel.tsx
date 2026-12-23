import { Gauge, SlidersHorizontal, Wrench } from 'lucide-react';
import { getCalibratorReading } from '../solver';
import {
  PID_FAULT_LABELS,
  SIMULATE_MA_PRESETS,
  type CalibratorMode,
  type PidFaultType,
  type Pt100WiringMode,
} from '../types';
import { usePidStore } from '../usePidStore';

const CALIBRATOR_MODES: readonly { readonly id: CalibratorMode; readonly label: string }[] = [
  { id: 'mA_DC', label: 'mA DC' },
  { id: 'VDC', label: 'VDC' },
  { id: 'OHM', label: 'Ω' },
  { id: 'mV', label: 'mV' },
  { id: 'SIMULATE_mA', label: 'SIMULAR mA' },
];

const DIAGNOSIS_OPTIONS: readonly PidFaultType[] = [
  'BROKEN_4_20MA_LOOP',
  'WRONG_SCALING_SPAN',
  'INVERTED_PID_ACTION',
  'OSCILLATING_PID_KP',
  'STEADY_STATE_OFFSET',
  'DEAD_TRANSMITTER',
  'PT100_COMPENSATION_ERROR',
];

export function PidAndCalibratorPanel() {
  const level = usePidStore((s) => s.level);
  const sim = usePidStore((s) => s.sim);
  const setSp = usePidStore((s) => s.setSp);
  const setGains = usePidStore((s) => s.setGains);
  const setMode = usePidStore((s) => s.setMode);
  const setAction = usePidStore((s) => s.setAction);
  const setManualMv = usePidStore((s) => s.setManualMv);
  const setUseDigitalMode = usePidStore((s) => s.setUseDigitalMode);
  const setDigitalValveOn = usePidStore((s) => s.setDigitalValveOn);
  const toggleDisturbance = usePidStore((s) => s.toggleDisturbance);
  const setCalibratorMode = usePidStore((s) => s.setCalibratorMode);
  const setSimulatedMa = usePidStore((s) => s.setSimulatedMa);
  const toggleInjectMa = usePidStore((s) => s.toggleInjectMa);
  const updateTransmitter = usePidStore((s) => s.updateTransmitter);
  const repairLoopWire = usePidStore((s) => s.repairLoopWire);
  const setPt100Wiring = usePidStore((s) => s.setPt100Wiring);
  const togglePolarity = usePidStore((s) => s.togglePolarity);
  const submitDiagnosis = usePidStore((s) => s.submitDiagnosis);

  const ui = level.ui ?? {};
  const { pid, process, transmitter, calibrator, measurements } = sim;

  const calRead = getCalibratorReading(
    calibrator.mode,
    measurements,
    calibrator.simulatedMa,
    calibrator.injectActive
  );

  return (
    <div className="flex flex-col gap-2.5">
      {/* Painel PID */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-3">
        <div className="mb-2.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-sky-400" />
            <h2 className="font-mono text-xs font-bold tracking-wider text-slate-200">
              CONTROLADOR PID
            </h2>
          </div>

          <div className="flex items-center gap-1 font-mono text-[10px]">
            {(['MAN', 'AUTO'] as const).map((m) => (
              <button
                key={m}
                type="button"
                disabled={ui.allowModeSwitch === false}
                onClick={() => setMode(m)}
                className={`rounded border px-2 py-0.5 font-bold transition ${
                  pid.mode === m
                    ? m === 'AUTO'
                      ? 'border-emerald-400 bg-emerald-950/80 text-emerald-200'
                      : 'border-amber-400 bg-amber-950/80 text-amber-200'
                    : 'border-slate-700 bg-slate-800 text-slate-400 hover:bg-slate-700 disabled:opacity-40'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Comparação Digital vs Analógico (M0 L00) */}
        {ui.showDigitalCompare && (
          <div className="mb-2.5 rounded-lg border border-slate-800 bg-slate-950/75 p-2">
            <div className="mb-1.5 flex items-center justify-between font-mono text-[10px]">
              <span className="text-slate-300">Tipo de Comando:</span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => setUseDigitalMode(true)}
                  className={`rounded border px-2 py-0.5 ${
                    pid.useDigitalMode
                      ? 'border-sky-400 bg-sky-950 text-sky-200'
                      : 'border-slate-700 bg-slate-800 text-slate-400'
                  }`}
                >
                  DIGITAL (ON/OFF)
                </button>
                <button
                  type="button"
                  onClick={() => setUseDigitalMode(false)}
                  className={`rounded border px-2 py-0.5 ${
                    !pid.useDigitalMode
                      ? 'border-lime-400 bg-lime-950 text-lime-200'
                      : 'border-slate-700 bg-slate-800 text-slate-400'
                  }`}
                >
                  ANALÓGICO (0–100%)
                </button>
              </div>
            </div>
            {pid.useDigitalMode && (
              <button
                type="button"
                onClick={() => setDigitalValveOn(!pid.digitalValveOn)}
                className={`w-full rounded border py-1.5 font-mono text-xs font-bold ${
                  pid.digitalValveOn
                    ? 'border-emerald-400 bg-emerald-950/80 text-emerald-200'
                    : 'border-slate-700 bg-slate-800 text-slate-300'
                }`}
              >
                VÁLVULA DIGITAL: {pid.digitalValveOn ? 'LIGADA (100%)' : 'DESLIGADA (0%)'}
              </button>
            )}
          </div>
        )}

        {/* SetPoint */}
        {ui.allowSpChange !== false && (
          <div className="mb-2">
            <div className="flex justify-between font-mono text-[10px] text-sky-300">
              <span>SP (SetPoint)</span>
              <span>
                {pid.sp.toFixed(1)} {process.unit}
              </span>
            </div>
            <input
              type="range"
              min={process.minPv}
              max={process.maxPv}
              step={process.maxPv <= 15 ? 0.5 : 1}
              value={pid.sp}
              onChange={(e) => setSp(Number(e.target.value))}
              className="w-full accent-sky-400"
            />
          </div>
        )}

        {/* Saída Manual MV */}
        {(pid.mode === 'MAN' && !pid.useDigitalMode) && (
          <div className="mb-2">
            <div className="flex justify-between font-mono text-[10px] text-amber-300">
              <span>MV Manual</span>
              <span>{pid.manualMv.toFixed(0)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              disabled={ui.allowManualMv === false}
              value={pid.manualMv}
              onChange={(e) => setManualMv(Number(e.target.value))}
              className="w-full accent-amber-400 disabled:opacity-40"
            />
          </div>
        )}

        {/* Ação DIRECT / REVERSE */}
        {ui.showActionToggle && (
          <div className="mb-2.5 flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950/60 px-2.5 py-1.5 font-mono text-[10px]">
            <span className="text-slate-300">Ação PID:</span>
            <div className="flex gap-1">
              {(['REVERSE', 'DIRECT'] as const).map((act) => (
                <button
                  key={act}
                  type="button"
                  onClick={() => setAction(act)}
                  className={`rounded border px-2 py-0.5 font-bold ${
                    pid.action === act
                      ? 'border-amber-400 bg-amber-950/80 text-amber-200'
                      : 'border-slate-700 bg-slate-800 text-slate-400 hover:bg-slate-700'
                  }`}
                >
                  {act}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Ganhos Kp, Ki, Kd */}
        {ui.showPidGains && (
          <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-950/60 p-2">
            <div>
              <div className="flex justify-between font-mono text-[10px] text-slate-300">
                <span>Kp (Proporcional)</span>
                <span className="text-lime-300">{pid.kp.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={16}
                step={0.1}
                value={pid.kp}
                onChange={(e) => setGains({ kp: Number(e.target.value) })}
                className="w-full accent-lime-400"
              />
            </div>
            <div>
              <div className="flex justify-between font-mono text-[10px] text-slate-300">
                <span>Ki (Integral)</span>
                <span className="text-emerald-300">{pid.ki.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={2.5}
                step={0.05}
                value={pid.ki}
                onChange={(e) => setGains({ ki: Number(e.target.value) })}
                className="w-full accent-emerald-400"
              />
            </div>
            <div>
              <div className="flex justify-between font-mono text-[10px] text-slate-300">
                <span>Kd (Derivativo)</span>
                <span className="text-cyan-300">{pid.kd.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={4}
                step={0.05}
                value={pid.kd}
                onChange={(e) => setGains({ kd: Number(e.target.value) })}
                className="w-full accent-cyan-400"
              />
            </div>
          </div>
        )}

        {/* Distúrbio */}
        {(ui.showDisturbanceButton || ui.allowDisturbance) && (
          <button
            type="button"
            onClick={toggleDisturbance}
            className={`mt-2 w-full rounded border py-1.5 font-mono text-[10px] font-bold transition ${
              process.disturbanceActive
                ? 'border-amber-400 bg-amber-950/70 text-amber-200 hover:bg-amber-900/70'
                : 'border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {process.disturbanceActive ? 'FECHAR DRENO (Remover Distúrbio)' : 'ABRIR DRENO (Aplicar Distúrbio)'}
          </button>
        )}
      </section>

      {/* Calibrador de Loop Virtual */}
      {ui.showCalibrator !== false && (
        <section className="rounded-xl border border-slate-800 bg-slate-900/90 p-3">
          <div className="mb-2 flex items-center gap-2">
            <Gauge className="h-4 w-4 text-cyan-400" />
            <h2 className="font-mono text-xs font-bold tracking-wider text-slate-200">
              CALIBRADOR DE LOOP / MULTÍMETRO
            </h2>
          </div>

          <div
            className={`mb-2 flex items-baseline justify-between rounded-lg border px-3 py-2 font-mono ${
              calRead.status === 'ALARM'
                ? 'border-rose-500/80 bg-rose-950/50 text-rose-200'
                : 'border-cyan-700/60 bg-slate-950 text-cyan-200'
            }`}
          >
            <span className="text-[10px] text-slate-400">{calibrator.mode}</span>
            <span className="text-xl font-bold">
              {calRead.value}
              <span className="ml-1.5 text-xs">{calRead.unit}</span>
            </span>
          </div>

          <div className="mb-2 grid grid-cols-5 gap-1 font-mono text-[9px]">
            {CALIBRATOR_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setCalibratorMode(m.id)}
                className={`rounded border px-1 py-1 font-bold ${
                  calibrator.mode === m.id
                    ? 'border-cyan-400 bg-cyan-950 text-cyan-200'
                    : 'border-slate-700 bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {(calibrator.mode === 'SIMULATE_mA' || ui.showSimulateMa) && (
            <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-950/70 p-2">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-slate-300">Simulação 4–20 mA</span>
                <button
                  type="button"
                  onClick={toggleInjectMa}
                  className={`rounded border px-2 py-0.5 font-bold ${
                    calibrator.injectActive
                      ? 'border-emerald-400 bg-emerald-950 text-emerald-200'
                      : 'border-slate-600 bg-slate-800 text-slate-300'
                  }`}
                >
                  {calibrator.injectActive ? 'INJETANDO' : 'INJETAR mA'}
                </button>
              </div>
              <div className="grid grid-cols-5 gap-1 font-mono text-[10px]">
                {SIMULATE_MA_PRESETS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setSimulatedMa(val)}
                    className={`rounded border py-1 font-bold ${
                      calibrator.simulatedMa === val
                        ? 'border-amber-400 bg-amber-950 text-amber-200'
                        : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {val} mA
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Ações de Campo / Manutenção */}
      {(ui.showLoopRepair ||
        ui.showScalingEditor ||
        ui.showPt100Wiring ||
        ui.showPolarityToggle ||
        ui.showDiagnosisSelector) && (
        <section className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/90 p-3">
          <div className="flex items-center gap-2">
            <Wrench className="h-4 w-4 text-amber-400" />
            <h2 className="font-mono text-xs font-bold tracking-wider text-slate-200">
              CAMPO / MANUTENÇÃO
            </h2>
          </div>

          {ui.showLoopRepair && !transmitter.loopWireConnected && (
            <button
              type="button"
              onClick={repairLoopWire}
              className="w-full rounded border border-emerald-500/80 bg-emerald-950/70 py-1.5 font-mono text-[11px] font-bold text-emerald-200 hover:bg-emerald-900/80"
            >
              Reparar Cabo do Loop 4–20 mA
            </button>
          )}

          {ui.showPolarityToggle && (
            <button
              type="button"
              onClick={togglePolarity}
              className="w-full rounded border border-amber-500/70 bg-amber-950/60 py-1.5 font-mono text-[11px] font-bold text-amber-200 hover:bg-amber-900/70"
            >
              Inverter Polaridade Termopar (+/-)
            </button>
          )}

          {ui.showPt100Wiring && (
            <div className="flex items-center justify-between font-mono text-[10px]">
              <span className="text-slate-300">Ligação PT100:</span>
              <div className="flex gap-1">
                {(['2_WIRE', '3_WIRE', '4_WIRE'] as Pt100WiringMode[]).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setPt100Wiring(w)}
                    className={`rounded border px-2 py-0.5 font-bold ${
                      transmitter.pt100Wiring === w
                        ? 'border-lime-400 bg-lime-950 text-lime-200'
                        : 'border-slate-700 bg-slate-800 text-slate-400'
                    }`}
                  >
                    {w.replace('_WIRE', ' fios')}
                  </button>
                ))}
              </div>
            </div>
          )}

          {ui.showScalingEditor && (
            <div className="grid grid-cols-2 gap-2 font-mono text-[10px]">
              <label className="flex flex-col gap-0.5 text-slate-300">
                CLP LRV ({transmitter.unit})
                <input
                  type="number"
                  value={transmitter.plcLrv}
                  onChange={(e) => updateTransmitter({ plcLrv: Number(e.target.value) })}
                  className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100"
                />
              </label>
              <label className="flex flex-col gap-0.5 text-slate-300">
                CLP URV ({transmitter.unit})
                <input
                  type="number"
                  value={transmitter.plcUrv}
                  onChange={(e) => updateTransmitter({ plcUrv: Number(e.target.value) })}
                  className="rounded border border-slate-700 bg-slate-950 px-2 py-1 text-slate-100"
                />
              </label>
            </div>
          )}

          {ui.showDiagnosisSelector && (
            <label className="flex flex-col gap-1 font-mono text-[10px] text-slate-300">
              Diagnóstico da Falha:
              <select
                value={sim.submittedDiagnosis ?? ''}
                onChange={(e) => submitDiagnosis(e.target.value as PidFaultType)}
                className="rounded border border-slate-700 bg-slate-950 px-2 py-1.5 text-slate-100"
              >
                <option value="">-- Selecionar causa raiz --</option>
                {DIAGNOSIS_OPTIONS.map((code) => (
                  <option key={code} value={code}>
                    {PID_FAULT_LABELS[code]}
                  </option>
                ))}
              </select>
            </label>
          )}
        </section>
      )}
    </div>
  );
}
