import React from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Box, Clock, Gauge, Minus, Plus, RotateCcw } from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import { ChamberVisual } from '../components/ChamberVisual';

export function ChamberMonitoringPage() {
  const { data, busyAction, adjustChamber } = useSystem();
  if (!data) return null;

  const { chamber, chamber_history, gate } = data;

  const statusColor =
    chamber.status === 'CAPACITY WARNING'
      ? 'text-rose-600 dark:text-rose-400'
      : chamber.status === 'HIGH'
        ? 'text-amber-600 dark:text-amber-400'
        : chamber.status === 'MODERATE'
          ? 'text-cyan-600 dark:text-cyan-400'
          : 'text-emerald-600 dark:text-emerald-400';

  const progressGradient =
    chamber.status === 'CAPACITY WARNING'
      ? 'bg-gradient-to-r from-amber-500 to-rose-500'
      : chamber.status === 'HIGH'
        ? 'bg-gradient-to-r from-cyan-500 to-amber-500'
        : 'bg-gradient-to-r from-cyan-500 to-teal-400';

  const chartData = [...chamber_history]
    .reverse()
    .map((item) => ({
      time: new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      load: item.load_kg,
      pct: item.percentage,
    }));

  const statusLevels = [
    { name: 'NORMAL', range: '0% – 34.9%', desc: 'Standard selective collection capacity' },
    { name: 'MODERATE', range: '35% – 64.9%', desc: 'Active harvest accumulation' },
    { name: 'HIGH', range: '65% – 84.9%', desc: 'Prepare vessel retrieval schedule' },
    { name: 'CAPACITY WARNING', range: '85% – 100%', desc: 'Auto-close gate recommended in Smart Mode' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Chamber Monitoring
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Subsea strain-gauge load telemetry and live biomass capacity estimation — all readings are simulated demo values.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void adjustChamber(25, 'Simulated selective catch batch (+25 kg)')}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
          >
            <Plus className="w-3.5 h-3.5" />
            Add +25 kg (Demo)
          </button>
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => void adjustChamber(85, 'High-load stress test (+85 kg)')}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300 hover:bg-amber-500/20 inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Test Warning (+85 kg)
          </button>
          <button
            type="button"
            disabled={busyAction !== null || chamber.load_kg <= 0}
            onClick={() => void adjustChamber(-40, 'Simulated chamber partial offload (-40 kg)')}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-cyan-800/70 bg-white dark:bg-[#0a1b34] text-slate-700 dark:text-slate-200 hover:border-cyan-500 inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
          >
            <Minus className="w-3.5 h-3.5" />
            Unload -40 kg
          </button>
          <button
            type="button"
            disabled={busyAction !== null || chamber.load_kg <= 0}
            onClick={() => void adjustChamber(-chamber.load_kg, 'Simulated full chamber retrieval & empty')}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-cyan-800/70 bg-white dark:bg-[#0a1b34] text-slate-700 dark:text-slate-200 hover:border-cyan-500 inline-flex items-center gap-1.5 whitespace-nowrap disabled:opacity-60"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Empty Chamber
          </button>
        </div>
      </div>

      {/* 4 Telemetry Metric Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="marine-panel rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Current Load (Simulated)</span>
            <Box className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {chamber.load_kg.toFixed(1)} <span className="text-sm font-normal text-slate-400">kg</span>
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Estimated capacity: {chamber.capacity_kg} kg
          </div>
        </div>

        <div className="marine-panel rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Load Percentage</span>
            <Gauge className="w-4 h-4 text-cyan-500" />
          </div>
          <div className={`mt-2 font-mono text-2xl font-bold tabular-nums ${statusColor}`}>
            {chamber.percentage.toFixed(1)}%
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Remaining: {(chamber.capacity_kg - chamber.load_kg).toFixed(1)} kg
          </div>
        </div>

        <div className="marine-panel rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Status Level</span>
            <AlertTriangle className="w-4 h-4 text-cyan-500" />
          </div>
          <div className={`mt-2 font-mono text-xl font-bold ${statusColor}`}>
            {chamber.status}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Automated safety thresholds active
          </div>
        </div>

        <div className="marine-panel rounded-xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Last Telemetry Update</span>
            <Clock className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="mt-2 font-mono text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {new Date(chamber.created_at).toLocaleTimeString()}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Simulated HX711 Load Cell Array
          </div>
        </div>
      </section>

      {/* Animated Progress Bar Card */}
      <section className="marine-panel rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Chamber Fill Telemetry
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              All values are simulated demo data synchronized with the backend API.
            </p>
          </div>
          <span className={`font-mono text-sm font-bold tabular-nums ${statusColor}`}>
            {chamber.load_kg.toFixed(1)} kg / {chamber.capacity_kg} kg ({chamber.percentage.toFixed(1)}%)
          </span>
        </div>

        <div className="relative h-4 w-full rounded-full bg-slate-200 dark:bg-slate-800/90 overflow-hidden">
          <div
            style={{ width: `${Math.min(chamber.percentage, 100)}%` }}
            className={`h-full rounded-full transition-all duration-700 ${progressGradient}`}
          />
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {statusLevels.map((lvl) => {
            const isActive = chamber.status === lvl.name;
            return (
              <div
                key={lvl.name}
                className={`rounded-lg p-3 border text-xs transition-colors ${
                  isActive
                    ? 'border-cyan-500/60 bg-cyan-500/10'
                    : 'border-slate-200 dark:border-cyan-950/70 bg-slate-50/70 dark:bg-[#07152a]'
                }`}
              >
                <div className="flex items-center justify-between font-mono font-semibold">
                  <span className={isActive ? 'text-cyan-600 dark:text-cyan-300' : 'text-slate-600 dark:text-slate-400'}>
                    {lvl.name}
                  </span>
                  <span className="text-[11px] text-slate-400">{lvl.range}</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{lvl.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Chamber Visual + Trend Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <section className="marine-panel rounded-xl p-5 space-y-3">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Animated Chamber Cross-Section
          </h2>
          <ChamberVisual chamber={chamber} gateStatus={gate.status} />
        </section>

        <section className="marine-panel rounded-xl p-5 flex flex-col justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Recent Load Progression (kg)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live series of simulated chamber weight readings
            </p>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="chamberLoadGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.16)" />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} domain={[0, chamber.capacity_kg]} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#07152a',
                    borderColor: 'rgba(6, 182, 212, 0.35)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#f1f5f9',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="load"
                  name="Load (kg)"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  fill="url(#chamberLoadGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
