import React from 'react';
import { motion } from 'motion/react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  DoorClosed,
  DoorOpen,
  OctagonX,
  Sliders,
  Sparkles,
} from 'lucide-react';
import { useSystem } from '../context/SystemContext';

export function GateControlPage() {
  const { data, busyAction, openGate, closeGate, stopGate, setMode } = useSystem();
  if (!data) return null;

  const { gate, recent_gate_events, chamber, settings } = data;
  const isManual = gate.operating_mode === 'MANUAL';

  const displayStatus =
    gate.status === 'MOVING'
      ? 'MOVING'
      : gate.status === 'STOPPED'
        ? 'STOPPED'
        : isManual
          ? `${gate.status} · MANUAL CONTROL`
          : gate.status;

  const statusTone =
    gate.status === 'OPEN'
      ? 'text-emerald-600 dark:text-emerald-400 border-emerald-500/40 bg-emerald-500/10'
      : gate.status === 'MOVING'
        ? 'text-amber-600 dark:text-amber-400 border-amber-500/40 bg-amber-500/10'
        : gate.status === 'STOPPED'
          ? 'text-rose-600 dark:text-rose-400 border-rose-500/40 bg-rose-500/10'
          : 'text-cyan-600 dark:text-cyan-400 border-cyan-500/40 bg-cyan-500/10';

  const doorSlidePct = gate.aperture_percent / 2; // each leaf slides up to 50%

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Gate Control Center
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Interactive underwater intake gate simulation with Smart Mode selective automation and Manual override controls.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-mono font-semibold whitespace-nowrap">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          DEMO SIMULATION ONLY — NO PHYSICAL ACTUATOR
        </div>
      </div>

      {/* Large Gate Status Indicator */}
      <section className={`rounded-xl p-5 border flex flex-col md:flex-row md:items-center justify-between gap-4 ${statusTone}`}>
        <div>
          <div className="text-xs font-mono uppercase tracking-wider opacity-80">
            Active Gate State (Demo Simulation)
          </div>
          <div className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
            {displayStatus}
          </div>
          <div className="mt-1.5 text-xs flex items-center gap-2 opacity-90">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>{gate.last_action}</span>
          </div>
        </div>

        <div className="text-left md:text-right font-mono tabular-nums">
          <div className="text-xs opacity-75">Aperture Opening</div>
          <div className="text-3xl font-bold">{gate.aperture_percent}%</div>
          <div className="text-[11px] opacity-75">
            Updated {new Date(gate.last_updated).toLocaleTimeString()}
          </div>
        </div>
      </section>

      {/* Main Split: Animated Gate Hatch + Interactive Control Console */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Visual Gate Animation */}
        <section className="marine-panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Intake Hatch Mechanism (Demo Simulation)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Dual-leaf hydrodynamic selective intake aperture
              </p>
            </div>
            <span className="text-xs font-mono text-cyan-600 dark:text-cyan-400">
              {gate.operating_mode} MODE
            </span>
          </div>

          <div
            data-testid="gate-animation"
            className="relative h-64 rounded-xl border border-cyan-900/50 bg-[#041122] overflow-hidden flex items-center justify-center p-6"
          >
            {/* Underwater corridor interior visible when gate opens */}
            <div className="relative w-full max-w-md h-44 rounded-lg border-2 border-cyan-500/40 bg-gradient-to-b from-[#062847] via-[#041d36] to-[#020e1e] overflow-hidden shadow-inner">
              {/* Interior corridor glow + depth guides */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                <div className="text-xs font-mono text-cyan-300/80">SELECTIVE INTAKE CORRIDOR</div>
                <div className="mt-1 text-lg font-mono font-bold text-white tabular-nums">
                  {gate.aperture_percent}% OPEN
                </div>
                <div className="text-[11px] font-mono text-slate-400">
                  Chamber Load: {chamber.percentage.toFixed(1)}% ({chamber.status})
                </div>
              </div>

              {/* Left Mechanical Hatch Leaf */}
              <motion.div
                animate={{ x: `-${doorSlidePct * 2}%` }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-slate-800 to-slate-700 border-r-2 border-cyan-400/70 flex items-center justify-end pr-3"
              >
                <div className="w-1.5 h-16 rounded-full bg-cyan-400/50" />
              </motion.div>

              {/* Right Mechanical Hatch Leaf */}
              <motion.div
                animate={{ x: `${doorSlidePct * 2}%` }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l from-slate-800 to-slate-700 border-l-2 border-cyan-400/70 flex items-center justify-start pl-3"
              >
                <div className="w-1.5 h-16 rounded-full bg-cyan-400/50" />
              </motion.div>
            </div>
          </div>

          <div className="rounded-lg p-3.5 bg-slate-100/90 dark:bg-[#07152a] border border-slate-200 dark:border-cyan-950 text-xs space-y-1">
            <div className="font-semibold text-slate-800 dark:text-slate-200">
              {gate.operating_mode === 'SMART' ? 'Smart Mode Logic Active' : 'Manual Override Active'}
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              {gate.operating_mode === 'SMART'
                ? `Automatically opens simulated intake when Target Fish confidence >= ${settings.smart_gate_confidence_threshold}% within 5.5m, and closes for protected non-target fauna or when chamber load reaches 85%.`
                : 'Automated Smart Mode triggers are suspended. Use the operator controls to command the simulated gate.'}
            </p>
          </div>
        </section>

        {/* Interactive Controls */}
        <section className="marine-panel rounded-xl p-5 flex flex-col justify-between gap-5">
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Operating Mode Selector
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Choose between autonomous selective logic or direct manual simulation control.
              </p>

              <div className="mt-3 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void setMode('SMART')}
                  className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
                    gate.operating_mode === 'SMART'
                      ? 'bg-cyan-600 border-cyan-500 text-white shadow-md shadow-cyan-500/20'
                      : 'bg-white dark:bg-[#08172d] border-slate-300 dark:border-cyan-900/60 text-slate-700 dark:text-slate-300 hover:border-cyan-500'
                  }`}
                >
                  <Sparkles className="w-4 h-4" />
                  SMART MODE
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void setMode('MANUAL')}
                  className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-colors flex items-center justify-center gap-2 whitespace-nowrap ${
                    gate.operating_mode === 'MANUAL'
                      ? 'bg-cyan-600 border-cyan-500 text-white shadow-md shadow-cyan-500/20'
                      : 'bg-white dark:bg-[#08172d] border-slate-300 dark:border-cyan-900/60 text-slate-700 dark:text-slate-300 hover:border-cyan-500'
                  }`}
                >
                  <Sliders className="w-4 h-4" />
                  MANUAL MODE
                </button>
              </div>
            </div>

            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Simulated Gate Commands (DEMO SIMULATION)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                All actions update the backend state, trigger animation, and log an audit record.
              </p>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void openGate()}
                  className="py-3.5 px-4 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60"
                >
                  <DoorOpen className="w-4 h-4" />
                  OPEN GATE
                </button>

                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void closeGate()}
                  className="py-3.5 px-4 rounded-xl text-sm font-semibold bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 text-white transition-colors flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60"
                >
                  <DoorClosed className="w-4 h-4" />
                  CLOSE GATE
                </button>

                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void stopGate()}
                  className="py-3.5 px-4 rounded-xl text-sm font-semibold bg-amber-600 hover:bg-amber-500 text-white transition-colors flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60"
                >
                  <OctagonX className="w-4 h-4" />
                  STOP
                </button>
              </div>
            </div>
          </div>

          {/* Software Emergency Stop Bar */}
          <div className="pt-4 border-t border-slate-200 dark:border-cyan-950/80">
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void stopGate()}
              className="w-full py-3.5 px-5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-display font-bold text-sm tracking-wide transition-colors flex items-center justify-center gap-2.5 shadow-lg shadow-rose-600/20 disabled:opacity-60"
            >
              <AlertOctagon className="w-5 h-5" />
              EMERGENCY SOFTWARE STOP (DEMO SIMULATION)
            </button>
          </div>
        </section>
      </div>

      {/* Gate Operation History */}
      <section className="marine-panel rounded-xl p-5">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
          Gate Operation History
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-cyan-950 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4">Timestamp</th>
                <th className="py-2.5 pr-4">Transition</th>
                <th className="py-2.5 pr-4">Mode</th>
                <th className="py-2.5">Action / Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-cyan-950/60">
              {recent_gate_events.map((evt) => (
                <tr key={evt.id} className="hover:bg-slate-100/70 dark:hover:bg-slate-800/40">
                  <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {new Date(evt.created_at).toLocaleString()}
                  </td>
                  <td className="py-2.5 pr-4 font-mono font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                    {evt.previous_status} → {evt.new_status}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-cyan-600 dark:text-cyan-400 whitespace-nowrap">
                    {evt.operating_mode}
                  </td>
                  <td className="py-2.5 text-slate-700 dark:text-slate-300">
                    {evt.action}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
