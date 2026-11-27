import React from 'react';
import {
  Activity,
  Droplets,
  Pause,
  Play,
  Radar,
  RotateCcw,
  ScanEye,
  StepForward,
  Thermometer,
  Waves,
  Wind,
} from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import { UnderwaterMonitor } from '../components/UnderwaterMonitor';
import { SonarRadar } from '../components/SonarRadar';

export function LiveMonitoringPage() {
  const { data, busyAction, controlSimulation, simulateDetection, runSonarScan } = useSystem();
  if (!data) return null;

  const { sensors, sonar, gate, recent_detections, recent_events, simulation, chamber } = data;

  const envCards = [
    { label: 'Operating Depth', value: `${sensors.depth_m.toFixed(2)} m`, icon: Waves },
    { label: 'Water Temperature', value: `${sensors.water_temp_c.toFixed(1)} °C`, icon: Thermometer },
    { label: 'Water Turbidity', value: `${sensors.turbidity_ntu.toFixed(2)} NTU`, icon: Droplets },
    { label: 'Current Velocity', value: `${sensors.current_speed_ms.toFixed(2)} m/s`, icon: Wind },
    { label: 'Dissolved Oxygen', value: `${sensors.dissolved_oxygen_mgl.toFixed(2)} mg/L`, icon: Activity },
    { label: 'Acoustic Floor', value: `${sensors.acoustic_noise_db.toFixed(1)} dB`, icon: Radar },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Live Marine Monitoring
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Synchronized real-time subsea camera, acoustic radar, and hydrodynamic sensor telemetry (Demo Simulation).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void controlSimulation(simulation.running ? 'PAUSE' : 'START')}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              simulation.running
                ? 'bg-amber-600 hover:bg-amber-500 text-white'
                : 'bg-emerald-600 hover:bg-emerald-500 text-white'
            }`}
          >
            {simulation.running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {simulation.running ? 'Pause Simulation' : 'Start Simulation'}
          </button>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void controlSimulation('TICK')}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-cyan-800/70 bg-white dark:bg-[#0a1b34] text-slate-700 dark:text-slate-200 hover:border-cyan-500 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <StepForward className="w-3.5 h-3.5" />
            Step Tick
          </button>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void controlSimulation('RESET')}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-cyan-800/70 bg-white dark:bg-[#0a1b34] text-slate-700 dark:text-slate-200 hover:border-cyan-500 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Simulation
          </button>
        </div>
      </div>

      {/* Live Environmental Telemetry Strip */}
      <section aria-label="Underwater Environmental Sensors" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {envCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="marine-panel rounded-xl p-3.5">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="truncate">{card.label}</span>
                <Icon className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
              </div>
              <div className="mt-2 font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {card.value}
              </div>
            </div>
          );
        })}
      </section>

      {/* Main Split: Underwater Feed + Sonar Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 marine-panel rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Primary Optical Corridor
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                Tick #{simulation.tick_count} · Speed: {simulation.speed} ({simulation.interval_ms / 1000}s) · Chamber {chamber.percentage.toFixed(1)}%
              </p>
            </div>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void simulateDetection()}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <ScanEye className="w-3.5 h-3.5" />
              Trigger Detection
            </button>
          </div>

          <UnderwaterMonitor
            detections={recent_detections}
            sensors={sensors}
            gateStatus={gate.status}
          />
        </section>

        <section className="marine-panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Live Acoustic Sweep
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Density: {sonar.estimated_density}
              </p>
            </div>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void runSonarScan()}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border border-cyan-500/40 text-cyan-700 dark:text-cyan-300 hover:bg-cyan-500/15 whitespace-nowrap"
            >
              Ping Sonar
            </button>
          </div>

          <SonarRadar reading={sonar} size={290} isScanning={simulation.running} />
        </section>
      </div>

      {/* Live Telemetry Stream */}
      <section className="marine-panel rounded-xl p-5">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
          Live Event Stream
        </h2>
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1 font-mono text-xs tabular-nums">
          {recent_events.slice(0, 12).map((evt) => (
            <div
              key={evt.id}
              className="px-3 py-2 rounded-lg bg-slate-100/80 dark:bg-[#07152a] border border-slate-200/80 dark:border-cyan-950 flex flex-wrap items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="text-slate-400 shrink-0">
                  {new Date(evt.created_at).toLocaleTimeString()}
                </span>
                <span
                  className={`font-semibold shrink-0 ${
                    evt.severity === 'CRITICAL'
                      ? 'text-rose-500'
                      : evt.severity === 'WARNING'
                        ? 'text-amber-500'
                        : evt.severity === 'SUCCESS'
                          ? 'text-emerald-500'
                          : 'text-cyan-500'
                  }`}
                >
                  [{evt.severity}]
                </span>
                <span className="text-slate-800 dark:text-slate-200 truncate">
                  {evt.event_type}: {evt.description}
                </span>
              </div>
              <span className="text-[11px] text-slate-500">{evt.status}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
