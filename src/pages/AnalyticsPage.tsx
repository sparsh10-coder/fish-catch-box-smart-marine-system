import React, { useCallback, useEffect, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calendar, Download, RefreshCw } from 'lucide-react';
import { api } from '../lib/api';
import type { AnalyticsPayload } from '../shared/types';

export function AnalyticsPage() {
  const [view, setView] = useState<'daily' | 'weekly'>('daily');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');
  const [analytics, setAnalytics] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [downloading, setDownloading] = useState<boolean>(false);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getAnalytics(view, dateFrom || undefined, dateTo || undefined);
      setAnalytics(res);
    } finally {
      setLoading(false);
    }
  }, [dateFrom, dateTo, view]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const handleDownloadCsv = async () => {
    setDownloading(true);
    try {
      const url = api.getAnalyticsCsvUrl(view, dateFrom || undefined, dateTo || undefined);
      const res = await fetch(url);
      if (!res.ok) throw new Error('CSV export failed');
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objUrl;
      link.download = `fish-catch-box-${view}-report-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objUrl);
    } finally {
      setDownloading(false);
    }
  };

  const tooltipStyle = {
    backgroundColor: '#07152a',
    borderColor: 'rgba(6, 182, 212, 0.35)',
    borderRadius: '8px',
    fontSize: '12px',
    color: '#f1f5f9',
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Analytics & Reports
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Selective catch performance, chamber load curves, gate actuation cycles, and downloadable CSV reporting.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Daily / Weekly Switcher */}
          <div className="inline-flex p-1 rounded-lg bg-white dark:bg-[#08172d] border border-slate-200 dark:border-cyan-900/60">
            <button
              type="button"
              onClick={() => setView('daily')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                view === 'daily'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Daily View
            </button>
            <button
              type="button"
              onClick={() => setView('weekly')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                view === 'weekly'
                  ? 'bg-cyan-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Weekly View
            </button>
          </div>

          <button
            type="button"
            disabled={downloading}
            onClick={() => void handleDownloadCsv()}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors inline-flex items-center gap-2 whitespace-nowrap shadow-sm shadow-cyan-500/20 disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            {downloading ? 'Exporting CSV...' : 'Download CSV Report'}
          </button>
        </div>
      </div>

      {/* Date Filters */}
      <section className="marine-panel rounded-xl p-4 flex flex-wrap items-end gap-4">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
          <Calendar className="w-4 h-4 text-cyan-500" />
          <span>Date Filter</span>
        </div>
        <label className="flex flex-col gap-1 text-xs">
          <span className="text-slate-500 dark:text-slate-400">From</span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#07152a] border border-slate-300 dark:border-cyan-900/70 text-slate-800 dark:text-slate-200 font-mono text-xs"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs">
          <span className="text-slate-500 dark:text-slate-400">To</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#07152a] border border-slate-300 dark:border-cyan-900/70 text-slate-800 dark:text-slate-200 font-mono text-xs"
          />
        </label>
        {(dateFrom || dateTo) && (
          <button
            type="button"
            onClick={() => {
              setDateFrom('');
              setDateTo('');
            }}
            className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:bg-cyan-500/10"
          >
            Reset Dates
          </button>
        )}
        <button
          type="button"
          onClick={() => void loadAnalytics()}
          className="ml-auto px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-cyan-900/70 text-slate-700 dark:text-slate-300 hover:border-cyan-500 inline-flex items-center gap-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </section>

      {/* Summary Cards */}
      {analytics && (
        <>
          <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="marine-panel rounded-xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Total Detections</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {analytics.totals.total_detections}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">{view.toUpperCase()} window</div>
            </div>
            <div className="marine-panel rounded-xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Target Fish</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {analytics.totals.target_fish_count}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Approved species</div>
            </div>
            <div className="marine-panel rounded-xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Selectivity Rate</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-cyan-600 dark:text-cyan-400 tabular-nums">
                {analytics.totals.selectivity_rate.toFixed(1)}%
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Bycatch reduction KPI</div>
            </div>
            <div className="marine-panel rounded-xl p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Avg Chamber Load</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {analytics.totals.avg_chamber_load_kg.toFixed(1)} kg
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Mean biomass load</div>
            </div>
            <div className="marine-panel rounded-xl p-4 col-span-2 lg:col-span-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">Gate Operations</div>
              <div className="mt-1.5 font-mono text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {analytics.totals.gate_cycles}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {analytics.totals.warnings_count} warnings logged
              </div>
            </div>
          </section>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* 1. Target Detections Over Time */}
            <section className="marine-panel rounded-xl p-5 space-y-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Target Detections Over Time
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Target Fish vs. Non-Target / Unknown detections (Demo Dataset)
                </p>
              </div>
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.series} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <defs>
                      <linearGradient id="targetGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.38} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                      </linearGradient>
                      <linearGradient id="nonTargetGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.16)" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Area
                      type="monotone"
                      dataKey="target_detections"
                      name="Target Fish"
                      stroke="#10b981"
                      strokeWidth={2}
                      fill="url(#targetGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="non_target_detections"
                      name="Non-Target / Unknown"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      fill="url(#nonTargetGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* 2. Chamber Load Over Time */}
            <section className="marine-panel rounded-xl p-5 space-y-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Chamber Load Over Time (kg)
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Biomass accumulation profile against 500 kg chamber limit
                </p>
              </div>
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.series} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.16)" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                      type="monotone"
                      dataKey="chamber_load_kg"
                      name="Chamber Load (kg)"
                      stroke="#06b6d4"
                      strokeWidth={2.5}
                      dot={{ r: 3.5, fill: '#06b6d4' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* 3. Gate Operation History & System Activity */}
            <section className="marine-panel rounded-xl p-5 space-y-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Gate Operation History & System Activity
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Actuation cycles compared with total telemetry system events
                </p>
              </div>
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.series} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.16)" />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="gate_operations" name="Gate Cycles" fill="#14b8a6" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="system_events" name="System Events" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* 4. Daily Detection Statistics Breakdown */}
            <section className="marine-panel rounded-xl p-5 space-y-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Classification Distribution
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Cumulative breakdown of simulated AI identification categories
                </p>
              </div>
              <div className="h-[270px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={analytics.object_breakdown}
                    layout="vertical"
                    margin={{ top: 10, right: 24, left: 20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.16)" />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <YAxis type="category" dataKey="name" width={145} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="value" name="Detections" fill="#06b6d4" radius={[0, 6, 6, 0]} barSize={28} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
