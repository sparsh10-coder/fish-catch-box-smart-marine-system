import React, { useState } from 'react';
import { Activity, Compass, Crosshair, Radar, Signal } from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import { SonarRadar } from '../components/SonarRadar';
import type { SonarTargetBlip } from '../shared/types';

export function SonarAnalyticsPage() {
  const { data, busyAction, runSonarScan } = useSystem();
  const [selectedBlip, setSelectedBlip] = useState<SonarTargetBlip | null>(null);

  if (!data) return null;

  const { sonar, sonar_history, simulation } = data;
  const currentBlip = selectedBlip ?? sonar.targets[0] ?? null;

  const metrics = [
    {
      label: 'Nearest Target Distance',
      value: `${sonar.target_distance.toFixed(2)} m`,
      sub: 'Calibrated 10m Range',
      icon: Crosshair,
    },
    {
      label: 'Active Target Count',
      value: String(sonar.target_count),
      sub: 'Distinct acoustic echoes',
      icon: Radar,
    },
    {
      label: 'Detection Intensity',
      value: `${sonar.detection_intensity.toFixed(1)} dB`,
      sub: 'Mean return strength',
      icon: Signal,
    },
    {
      label: 'Estimated Fish Density',
      value: sonar.estimated_density,
      sub: `Scan Status: ${sonar.scan_status}`,
      icon: Activity,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Sonar Analytics
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            360° multibeam acoustic radar monitoring proximity, school density, and forward intake sector echoes (Demo Simulation).
          </p>
        </div>

        <button
          type="button"
          disabled={busyAction !== null}
          onClick={() => void runSonarScan()}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-md shadow-cyan-500/20 disabled:opacity-60"
        >
          <Radar className="w-4 h-4" />
          Generate Simulated Sonar Scan
        </button>
      </div>

      {/* Sonar Metrics Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className="marine-panel rounded-xl p-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span>{m.label}</span>
                <Icon className="w-4 h-4 text-cyan-500" />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {m.value}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{m.sub}</div>
            </div>
          );
        })}
      </section>

      {/* Main Split: Circular Radar + Echo Contacts Table */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-stretch">
        <section className="xl:col-span-2 marine-panel rounded-xl p-5 flex flex-col items-center justify-between gap-4">
          <div className="w-full flex items-center justify-between text-xs">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Acoustic Radar Scope
            </h2>
            <span className="font-mono text-cyan-600 dark:text-cyan-400">450 kHz · DEMO</span>
          </div>

          <SonarRadar
            reading={sonar}
            size={360}
            isScanning={simulation.running}
            onSelectBlip={(blip) => setSelectedBlip(blip)}
          />

          <div className="w-full flex items-center justify-center gap-4 text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <span className="text-emerald-500">● Target Fish</span>
            <span className="text-amber-500">● Non-Target</span>
            <span className="text-sky-400">● Unknown</span>
          </div>
        </section>

        <section className="xl:col-span-3 marine-panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Detected Acoustic Contacts
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click any radar blip or contact row to inspect range, bearing, and echo return strength.
                </p>
              </div>
              <Compass className="w-4 h-4 text-cyan-500 shrink-0" />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-cyan-950 text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-3">Echo ID</th>
                    <th className="py-2 pr-3">Classification</th>
                    <th className="py-2 pr-3 text-right">Distance</th>
                    <th className="py-2 pr-3 text-right">Bearing</th>
                    <th className="py-2 pr-3 text-right">Return</th>
                    <th className="py-2 text-right">Est. Size</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-cyan-950/60">
                  {sonar.targets.map((blip) => {
                    const active = currentBlip?.id === blip.id;
                    return (
                      <tr
                        key={blip.id}
                        onClick={() => setSelectedBlip(blip)}
                        className={`cursor-pointer transition-colors ${
                          active
                            ? 'bg-cyan-500/12'
                            : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <td className="py-2.5 pr-3 font-mono font-semibold text-slate-900 dark:text-white">
                          {blip.id}
                        </td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`font-medium ${
                              blip.classification === 'Target Fish'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : blip.classification === 'Non-Target Object'
                                  ? 'text-amber-600 dark:text-amber-400'
                                  : 'text-sky-600 dark:text-sky-400'
                            }`}
                          >
                            {blip.classification}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                          {blip.distanceM.toFixed(2)} m
                        </td>
                        <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          {blip.angleDeg.toFixed(0)}°
                        </td>
                        <td className="py-2.5 pr-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          {blip.strength.toFixed(1)} dB
                        </td>
                        <td className="py-2.5 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          {blip.sizeCm.toFixed(1)} cm
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Sweep History */}
          <div className="pt-4 border-t border-slate-200 dark:border-cyan-950/80">
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Recent Sweep Log
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono tabular-nums">
              {sonar_history.slice(0, 4).map((hist) => (
                <div
                  key={hist.id}
                  className="px-3 py-2 rounded-lg bg-slate-100/80 dark:bg-[#07152a] border border-slate-200/80 dark:border-cyan-950 flex items-center justify-between"
                >
                  <span className="text-slate-700 dark:text-slate-200">
                    {hist.target_count} targets · {hist.estimated_density}
                  </span>
                  <span className="text-slate-400">
                    {new Date(hist.created_at).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
