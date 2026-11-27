import React from 'react';
import {
  Activity,
  Box,
  Cpu,
  DoorClosed,
  DoorOpen,
  Gauge,
  HeartPulse,
  Pause,
  Play,
  Radar,
  RotateCcw,
  ScanEye,
  Sliders,
  Sparkles,
  Target,
} from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import { UnderwaterMonitor } from '../components/UnderwaterMonitor';
import type { NavigationTab } from '../shared/types';

interface OverviewPageProps {
  onNavigate: (tab: NavigationTab) => void;
}

export function OverviewPage({ onNavigate }: OverviewPageProps) {
  const {
    data,
    busyAction,
    setMode,
    openGate,
    closeGate,
    resetDemo,
    simulateDetection,
    controlSimulation,
  } = useSystem();

  if (!data) return null;

  const { summary, gate, chamber, sensors, recent_detections, recent_events, simulation } = data;

  const chamberTone =
    summary.chamber_status === 'CAPACITY WARNING'
      ? 'text-rose-600 dark:text-rose-400'
      : summary.chamber_status === 'HIGH'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-emerald-600 dark:text-emerald-400';

  const gateTone =
    summary.gate_status === 'OPEN'
      ? 'text-emerald-600 dark:text-emerald-400'
      : summary.gate_status === 'MOVING'
        ? 'text-amber-600 dark:text-amber-400'
        : summary.gate_status === 'STOPPED'
          ? 'text-rose-600 dark:text-rose-400'
          : 'text-cyan-600 dark:text-cyan-400';

  const kpis = [
    {
      label: 'AI Detection Status',
      value: summary.ai_detection_status,
      sub: 'Optical Vision · Demo Sim',
      tone:
        summary.ai_detection_status === 'ACTIVE'
          ? 'text-emerald-600 dark:text-emerald-400'
          : 'text-amber-600 dark:text-amber-400',
      icon: ScanEye,
      target: 'ai-detection' as NavigationTab,
    },
    {
      label: 'Target Detections Today',
      value: String(summary.target_detections_today),
      sub: 'Selective Target Fish',
      tone: 'text-cyan-600 dark:text-cyan-400',
      icon: Target,
      target: 'ai-detection' as NavigationTab,
    },
    {
      label: 'Chamber Load',
      value: `${summary.chamber_load_kg.toFixed(1)} kg`,
      sub: `of ${summary.chamber_capacity_kg} kg capacity`,
      tone: chamberTone,
      icon: Box,
      target: 'chamber-monitoring' as NavigationTab,
    },
    {
      label: 'Chamber Capacity',
      value: `${summary.chamber_percentage.toFixed(1)}%`,
      sub: summary.chamber_status,
      tone: chamberTone,
      icon: Gauge,
      target: 'chamber-monitoring' as NavigationTab,
    },
    {
      label: 'Gate Status',
      value: summary.gate_status,
      sub: `${summary.operating_mode} MODE`,
      tone: gateTone,
      icon: DoorOpen,
      target: 'gate-control' as NavigationTab,
    },
    {
      label: 'Sonar Status',
      value: summary.sonar_status,
      sub: `${data.sonar.target_count} contacts · ${data.sonar.target_distance.toFixed(1)}m`,
      tone:
        summary.sonar_status === 'SCANNING'
          ? 'text-emerald-600 dark:text-emerald-400'
          : summary.sonar_status === 'OFFLINE'
            ? 'text-rose-600 dark:text-rose-400'
            : 'text-amber-600 dark:text-amber-400',
      icon: Radar,
      target: 'sonar-analytics' as NavigationTab,
    },
    {
      label: 'Sensor Connectivity',
      value: `${summary.online_devices}/${summary.total_devices}`,
      sub: summary.online_devices === summary.total_devices ? 'All nodes online' : 'Node attention needed',
      tone:
        summary.online_devices === summary.total_devices
          ? 'text-emerald-600 dark:text-emerald-400'
          : 'text-amber-600 dark:text-amber-400',
      icon: Cpu,
      target: 'device-management' as NavigationTab,
    },
    {
      label: 'System Health',
      value: `${summary.system_health.toFixed(1)}%`,
      sub: summary.system_health >= 90 ? 'Nominal Operation' : 'Degraded Diagnostics',
      tone:
        summary.system_health >= 90
          ? 'text-emerald-600 dark:text-emerald-400'
          : summary.system_health >= 70
            ? 'text-amber-600 dark:text-amber-400'
            : 'text-rose-600 dark:text-rose-400',
      icon: HeartPulse,
      target: 'device-management' as NavigationTab,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Marine Monitoring Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Smart marine monitoring and selective collection control interface — all live values operate in simulated Demo Mode.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void controlSimulation(simulation.running ? 'PAUSE' : 'START')}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-cyan-800/70 bg-white dark:bg-[#0a1b34] text-slate-700 dark:text-slate-200 hover:border-cyan-500 transition-colors inline-flex items-center gap-2 whitespace-nowrap disabled:opacity-60"
          >
            {simulation.running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {simulation.running ? 'Pause Simulation' : 'Start Simulation'}
          </button>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void simulateDetection()}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap shadow-sm shadow-cyan-500/20 disabled:opacity-60"
          >
            <ScanEye className="w-3.5 h-3.5" />
            Simulate Detection
          </button>
        </div>
      </div>

      {/* 8 KPI Metric Cards */}
      <section aria-label="System Metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={() => onNavigate(kpi.target)}
              className="marine-panel text-left rounded-xl p-4 hover:border-cyan-500/50 transition-colors group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {kpi.label}
                </span>
                <Icon className="w-4 h-4 text-slate-400 dark:text-cyan-400/70 group-hover:text-cyan-500 transition-colors" />
              </div>
              <div className={`mt-2.5 font-mono text-2xl font-bold tabular-nums ${kpi.tone}`}>
                {kpi.value}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                {kpi.sub}
              </div>
            </button>
          );
        })}
      </section>

      {/* Main Split: Underwater Monitoring Panel + Quick Controls & Chamber Summary */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
        {/* Underwater Monitoring Panel (2 cols) */}
        <section className="xl:col-span-2 marine-panel rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Underwater Monitoring Panel
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Simulated subsea optical corridor with active target tracking and distance calibration
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('ai-detection')}
              className="text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
            >
              Open AI Detection Console
            </button>
          </div>

          <UnderwaterMonitor
            detections={recent_detections}
            sensors={sensors}
            gateStatus={gate.status}
            onSelectDetection={() => onNavigate('ai-detection')}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            <span>
              Latest Track:{' '}
              <strong className="text-slate-800 dark:text-slate-200">
                {recent_detections[0]?.target_id ?? 'None'} ({recent_detections[0]?.object_type ?? 'Idle'})
              </strong>
            </span>
            <span>
              Chamber: <strong className="text-slate-800 dark:text-slate-200">{chamber.load_kg.toFixed(1)} kg</strong> ({chamber.percentage.toFixed(1)}%)
            </span>
          </div>
        </section>

        {/* Quick Controls Panel (1 col) */}
        <section className="marine-panel rounded-xl p-5 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Quick Controls
              </h2>
              <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400 font-semibold">
                DEMO SIMULATION
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Switch operating mode or command the simulated intake gate directly.
            </p>

            {/* Operating Mode Segmented Control */}
            <div className="mt-4">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
                Operating Mode
              </div>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-lg bg-slate-100 dark:bg-[#061224] border border-slate-200 dark:border-cyan-950">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void setMode('SMART')}
                  className={`py-2 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                    gate.operating_mode === 'SMART'
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Smart Mode
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void setMode('MANUAL')}
                  className={`py-2 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                    gate.operating_mode === 'MANUAL'
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Sliders className="w-3.5 h-3.5" />
                  Manual Mode
                </button>
              </div>
            </div>

            {/* Gate Command Buttons */}
            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">Intake Gate Actuation</span>
                <span className={`font-mono font-semibold ${gateTone}`}>
                  {gate.status} ({gate.aperture_percent}%)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void openGate()}
                  className="py-2.5 px-3 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                >
                  <DoorOpen className="w-4 h-4" />
                  Open Gate (Demo)
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void closeGate()}
                  className="py-2.5 px-3 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 text-white transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-60"
                >
                  <DoorClosed className="w-4 h-4" />
                  Close Gate (Demo)
                </button>
              </div>

              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void resetDemo()}
                className="w-full py-2 px-3 rounded-lg text-xs font-medium border border-slate-300 dark:border-cyan-900/70 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap disabled:opacity-60"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Demo
              </button>
            </div>
          </div>

          {/* Chamber Mini Progress */}
          <div className="pt-4 border-t border-slate-200 dark:border-cyan-950/80 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700 dark:text-slate-300">Chamber Load Progress</span>
              <span className={`font-mono font-semibold tabular-nums ${chamberTone}`}>
                {chamber.load_kg.toFixed(1)} / {chamber.capacity_kg} kg
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                style={{ width: `${Math.min(chamber.percentage, 100)}%` }}
                className={`h-full rounded-full transition-all duration-500 ${
                  chamber.status === 'CAPACITY WARNING'
                    ? 'bg-rose-500'
                    : chamber.status === 'HIGH'
                      ? 'bg-amber-500'
                      : 'bg-gradient-to-r from-cyan-500 to-teal-400'
                }`}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <span>STATUS: {chamber.status}</span>
              <span>{chamber.percentage.toFixed(1)}%</span>
            </div>
          </div>
        </section>
      </div>

      {/* System Activity Log */}
      <section className="marine-panel rounded-xl p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-500" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent System Activity
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('event-history')}
            className="text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline whitespace-nowrap"
          >
            View Full Event History
          </button>
        </div>

        <div className="divide-y divide-slate-200/80 dark:divide-cyan-950/70">
          {recent_events.slice(0, 7).map((evt) => (
            <div
              key={evt.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <span
                  className={`font-mono font-semibold shrink-0 w-20 ${
                    evt.severity === 'CRITICAL'
                      ? 'text-rose-500'
                      : evt.severity === 'WARNING'
                        ? 'text-amber-500'
                        : evt.severity === 'SUCCESS'
                          ? 'text-emerald-500'
                          : 'text-cyan-500'
                  }`}
                >
                  {evt.severity}
                </span>
                <div className="min-w-0">
                  <span className="font-semibold text-slate-800 dark:text-slate-100 mr-2">
                    {evt.event_type}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    {evt.description}
                  </span>
                </div>
              </div>
              <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                {new Date(evt.created_at).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
