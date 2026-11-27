import React, { useState } from 'react';
import {
  BatteryCharging,
  Cpu,
  Power,
  RefreshCw,
  Signal,
  Thermometer,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import type { DeviceRecord } from '../shared/types';

export function DeviceManagementPage() {
  const { data, busyAction, refreshDevices, toggleDevice } = useSystem();
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);

  if (!data) return null;

  const { devices } = data;
  const selectedDevice: DeviceRecord | null =
    devices.find((d) => d.id === selectedDeviceId) ?? null;

  const onlineCount = devices.filter((d) => d.status === 'ONLINE').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Device Management
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Subsea IoT hardware diagnostics — ready for ESP32, CAN bus, and MQTT sensor telemetry integration ({onlineCount}/{devices.length} online).
          </p>
        </div>

        <button
          type="button"
          disabled={busyAction !== null}
          onClick={() => void refreshDevices()}
          className="px-4 py-2.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-sm shadow-cyan-500/20 disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${busyAction === 'refresh-devices' ? 'animate-spin' : ''}`} />
          Refresh Devices
        </button>
      </div>

      {/* Device Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {devices.map((device) => {
          const online = device.status === 'ONLINE';
          return (
            <button
              key={device.id}
              type="button"
              onClick={() => setSelectedDeviceId(device.id)}
              className="marine-panel text-left rounded-xl p-5 hover:border-cyan-500/60 transition-colors flex flex-col justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        online
                          ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400'
                          : 'bg-rose-500/15 text-rose-500'
                      }`}
                    >
                      <Cpu className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {device.device_name}
                      </h2>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {device.device_type}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-mono font-semibold shrink-0 ${
                      online
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {online ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
                    {device.status}
                  </span>
                </div>

                {/* Health Bar */}
                <div className="pt-2 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">Device Health</span>
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                      {online ? `${device.health_percentage.toFixed(1)}%` : '0.0%'}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      style={{ width: `${online ? device.health_percentage : 0}%` }}
                      className={`h-full rounded-full transition-all duration-500 ${
                        online ? 'bg-gradient-to-r from-cyan-500 to-emerald-400' : 'bg-rose-500'
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Metadata Footer */}
              <div className="pt-3 border-t border-slate-200/80 dark:border-cyan-950/70 grid grid-cols-2 gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                <div>
                  Power:{' '}
                  <span className="text-slate-800 dark:text-slate-200">
                    {device.battery_percentage !== null ? `${device.battery_percentage.toFixed(0)}%` : '24V Bus'}
                  </span>
                </div>
                <div className="text-right">
                  Seen: <span className="text-slate-800 dark:text-slate-200">{new Date(device.last_seen).toLocaleTimeString()}</span>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Hardware Readiness Note */}
      <section className="marine-panel rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            ESP32 & Subsea Hardware Integration Architecture
          </h3>
          <p className="mt-1 text-slate-600 dark:text-slate-400 max-w-3xl">
            Every telemetry node maps cleanly to REST and MQTT payloads consumed by the Express backend. Click any device card above to inspect protocol diagnostics or simulate an offline fault alert.
          </p>
        </div>
        <div className="font-mono text-cyan-600 dark:text-cyan-400 whitespace-nowrap">
          ENDPOINT: /api/devices
        </div>
      </section>

      {/* Device Detail Modal */}
      {selectedDevice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="device-modal-title"
          onClick={() => setSelectedDeviceId(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0a192f] border border-slate-200 dark:border-cyan-800/70 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 dark:border-cyan-950 flex items-center justify-between">
              <div>
                <h2 id="device-modal-title" className="text-lg font-bold text-slate-900 dark:text-white">
                  {selectedDevice.device_name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedDevice.device_type}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close device details"
                onClick={() => setSelectedDeviceId(null)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-slate-100/90 dark:bg-[#07152a] border border-slate-200 dark:border-cyan-950">
                  <div className="text-slate-500 dark:text-slate-400">Status</div>
                  <div
                    className={`mt-1 font-mono font-bold text-sm ${
                      selectedDevice.status === 'ONLINE' ? 'text-emerald-500' : 'text-rose-500'
                    }`}
                  >
                    {selectedDevice.status}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-100/90 dark:bg-[#07152a] border border-slate-200 dark:border-cyan-950">
                  <div className="text-slate-500 dark:text-slate-400">Health Score</div>
                  <div className="mt-1 font-mono font-bold text-sm text-slate-900 dark:text-white tabular-nums">
                    {selectedDevice.status === 'ONLINE'
                      ? `${selectedDevice.health_percentage.toFixed(1)}%`
                      : '0.0%'}
                  </div>
                </div>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-cyan-950/70">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                    <BatteryCharging className="w-3.5 h-3.5" /> Power Source
                  </span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">
                    {selectedDevice.power_source}
                    {selectedDevice.battery_percentage !== null
                      ? ` (${selectedDevice.battery_percentage.toFixed(0)}%)`
                      : ''}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                    <Signal className="w-3.5 h-3.5" /> Link Quality
                  </span>
                  <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    {selectedDevice.signal_strength}% · {selectedDevice.protocol}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1.5">
                    <Thermometer className="w-3.5 h-3.5" /> Core Temp
                  </span>
                  <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    {selectedDevice.temperature_c.toFixed(1)} °C
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Firmware Build</span>
                  <span className="font-mono text-cyan-600 dark:text-cyan-400">
                    {selectedDevice.firmware_version}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Last Communication</span>
                  <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    {new Date(selectedDevice.last_seen).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={() => void toggleDevice(selectedDevice.id)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                    selectedDevice.status === 'ONLINE'
                      ? 'bg-rose-600 hover:bg-rose-500 text-white'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  {selectedDevice.status === 'ONLINE' ? 'Simulate Offline Fault' : 'Restore Node Online'}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDeviceId(null)}
                  className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-cyan-900 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
