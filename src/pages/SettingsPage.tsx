import React, { useState } from 'react';
import {
  Bell,
  Database,
  Download,
  Info,
  Moon,
  RotateCcw,
  Sliders,
  Sun,
} from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import type { SimulationSpeed } from '../shared/types';

export function SettingsPage() {
  const { data, busyAction, updateSettings, resetDemo } = useSystem();
  const [confirmReset, setConfirmReset] = useState(false);

  if (!data) return null;

  const { settings, summary } = data;

  const handleExportSnapshot = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fish-catch-box-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          System Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Configure simulation speed, Demo Mode behavior, alert preferences, display theme, and backend data management.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Simulation & System Configuration */}
        <section className="marine-panel rounded-xl p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-cyan-500" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Simulation & System Configuration
            </h2>
          </div>

          <div className="space-y-4 text-xs">
            {/* Demo Mode Toggle */}
            <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-200 dark:border-cyan-950/70">
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">Demo Mode</div>
                <div className="text-slate-500 dark:text-slate-400">
                  Run full software telemetry simulation without physical subsea sensors
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.demo_mode}
                aria-label="Toggle Demo Mode"
                disabled={busyAction !== null}
                onClick={() => void updateSettings({ demo_mode: !settings.demo_mode })}
                className={`w-12 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                  settings.demo_mode ? 'bg-cyan-600' : 'bg-slate-400 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    settings.demo_mode ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Auto-update Toggle */}
            <div className="flex items-center justify-between gap-4 py-2 border-b border-slate-200 dark:border-cyan-950/70">
              <div>
                <div className="font-semibold text-slate-800 dark:text-slate-200">Auto-Update Polling</div>
                <div className="text-slate-500 dark:text-slate-400">
                  Continuously synchronize live telemetry across dashboard screens
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.auto_update}
                aria-label="Toggle Auto-Update"
                disabled={busyAction !== null}
                onClick={() => void updateSettings({ auto_update: !settings.auto_update })}
                className={`w-12 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                  settings.auto_update ? 'bg-cyan-600' : 'bg-slate-400 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    settings.auto_update ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Simulation Speed */}
            <div className="space-y-2 py-1">
              <div className="font-semibold text-slate-800 dark:text-slate-200">Simulation Speed</div>
              <div className="grid grid-cols-3 gap-2">
                {(['SLOW', 'NORMAL', 'FAST'] as SimulationSpeed[]).map((spd) => (
                  <button
                    key={spd}
                    type="button"
                    disabled={busyAction !== null}
                    onClick={() => void updateSettings({ simulation_speed: spd })}
                    className={`py-2 px-3 rounded-lg font-mono font-semibold border transition-colors ${
                      settings.simulation_speed === spd
                        ? 'bg-cyan-600 border-cyan-500 text-white'
                        : 'bg-slate-50 dark:bg-[#07152a] border-slate-300 dark:border-cyan-900/70 text-slate-700 dark:text-slate-300 hover:border-cyan-500'
                    }`}
                  >
                    {spd}
                  </button>
                ))}
              </div>
            </div>

            {/* Chamber Capacity & Confidence Threshold */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <label className="flex flex-col gap-1.5">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Chamber Capacity (kg)
                </span>
                <select
                  value={settings.chamber_capacity_kg}
                  onChange={(e) => void updateSettings({ chamber_capacity_kg: Number(e.target.value) })}
                  className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#07152a] border border-slate-300 dark:border-cyan-900/70 font-mono text-slate-800 dark:text-slate-200"
                >
                  <option value={250}>250 kg (Compact)</option>
                  <option value={500}>500 kg (Standard)</option>
                  <option value={750}>750 kg (Commercial)</option>
                  <option value={1000}>1000 kg (Deep Sea)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Smart Gate Confidence Threshold
                </span>
                <select
                  value={settings.smart_gate_confidence_threshold}
                  onChange={(e) =>
                    void updateSettings({ smart_gate_confidence_threshold: Number(e.target.value) })
                  }
                  className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#07152a] border border-slate-300 dark:border-cyan-900/70 font-mono text-slate-800 dark:text-slate-200"
                >
                  <option value={80}>80% (Permissive)</option>
                  <option value={86}>86% (Balanced)</option>
                  <option value={90}>90% (Strict Selectivity)</option>
                  <option value={94}>94% (Ultra Selective)</option>
                </select>
              </label>
            </div>
          </div>
        </section>

        {/* Notifications & Theme Settings */}
        <section className="marine-panel rounded-xl p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-cyan-500" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Notifications & Appearance
            </h2>
          </div>

          <div className="space-y-3.5 text-xs">
            {[
              {
                key: 'notify_detections' as const,
                label: 'Target Detection Alerts',
                desc: 'Notify when simulated AI identifies target fish or protected marine life',
              },
              {
                key: 'notify_chamber_warning' as const,
                label: 'Chamber Capacity Warnings',
                desc: 'Alert immediately when simulated load reaches >= 85% threshold',
              },
              {
                key: 'notify_device_offline' as const,
                label: 'Device Offline Alerts',
                desc: 'Trigger critical notification if any subsea node loses heartbeat',
              },
              {
                key: 'notify_gate_changes' as const,
                label: 'Gate Actuation Notices',
                desc: 'Log notifications when intake gate opens, closes, or emergency stops',
              },
            ].map((item) => {
              const checked = settings[item.key];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-4 py-2 border-b border-slate-200 dark:border-cyan-950/70"
                >
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-200">{item.label}</div>
                    <div className="text-slate-500 dark:text-slate-400">{item.desc}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={`Toggle ${item.label}`}
                    disabled={busyAction !== null}
                    onClick={() => void updateSettings({ [item.key]: !checked })}
                    className={`w-12 h-6 rounded-full p-0.5 transition-colors shrink-0 ${
                      checked ? 'bg-cyan-600' : 'bg-slate-400 dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        checked ? 'translate-x-6' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}

            {/* Theme Selector */}
            <div className="pt-2 space-y-2">
              <div className="font-semibold text-slate-800 dark:text-slate-200">Interface Theme</div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void updateSettings({ theme: 'dark' })}
                  className={`py-2.5 px-3 rounded-lg font-semibold border flex items-center justify-center gap-2 transition-colors ${
                    settings.theme === 'dark'
                      ? 'bg-cyan-600 border-cyan-500 text-white'
                      : 'bg-slate-50 dark:bg-[#07152a] border-slate-300 dark:border-cyan-900/70 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  Deep Ocean Dark
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void updateSettings({ theme: 'light' })}
                  className={`py-2.5 px-3 rounded-lg font-semibold border flex items-center justify-center gap-2 transition-colors ${
                    settings.theme === 'light'
                      ? 'bg-cyan-600 border-cyan-500 text-white'
                      : 'bg-slate-50 dark:bg-[#07152a] border-slate-300 dark:border-cyan-900/70 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  Marine Lab Light
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Data Management */}
        <section className="marine-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-500" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Data Management & Persistence
            </h2>
          </div>

          <div className="rounded-lg p-3.5 bg-slate-100/80 dark:bg-[#07152a] border border-slate-200 dark:border-cyan-950 text-xs space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Active Storage Backend</span>
              <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                {summary.storage_backend === 'SUPABASE_POSTGRES'
                  ? 'Supabase PostgreSQL Connected'
                  : 'Local Persistent Demo Store'}
              </span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Provide <code className="font-mono">SUPABASE_URL</code> and{' '}
              <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code> in server environment variables and apply{' '}
              <code className="font-mono">supabase/schema.sql</code> to persist telemetry to Supabase PostgreSQL automatically.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExportSnapshot}
              className="px-4 py-2 rounded-lg text-xs font-semibold border border-slate-300 dark:border-cyan-900/70 text-slate-700 dark:text-slate-200 hover:border-cyan-500 inline-flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON Snapshot
            </button>

            {!confirmReset ? (
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => setConfirmReset(true)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white inline-flex items-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset All Demo Data
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={async () => {
                    await resetDemo();
                    setConfirmReset(false);
                  }}
                  className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white"
                >
                  Confirm Full Reset
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Application Information */}
        <section className="marine-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-cyan-500" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Application Information
            </h2>
          </div>

          <dl className="divide-y divide-slate-200 dark:divide-cyan-950/70 text-xs">
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Project Name</dt>
              <dd className="font-semibold text-slate-900 dark:text-white text-right">FISH CATCH BOX</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Mission</dt>
              <dd className="text-slate-700 dark:text-slate-300 text-right">
                Smart Marine Monitoring & Selective Collection System
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Competition Submission</dt>
              <dd className="font-medium text-cyan-600 dark:text-cyan-400 text-right">
                Avishkaar Season 4 Hackathon
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Hardware Readiness</dt>
              <dd className="text-slate-700 dark:text-slate-300 text-right">
                ESP32-S3 / HX711 Load Cells / 450 kHz Sonar / Edge AI Vision
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400">Safety Notice</dt>
              <dd className="text-amber-600 dark:text-amber-400 text-right font-medium">
                Software Demo Simulation — Zero Physical Actuator Output
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
}
