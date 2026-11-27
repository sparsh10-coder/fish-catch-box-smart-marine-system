import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, ScanEye, ShieldAlert } from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import { UnderwaterMonitor } from '../components/UnderwaterMonitor';
import type { DetectionRecord, ObjectType } from '../shared/types';

export function AIDetectionPage() {
  const { data, busyAction, simulateDetection } = useSystem();
  const [selected, setSelected] = useState<DetectionRecord | null>(null);

  const detections = data?.recent_detections ?? [];

  useEffect(() => {
    if (!selected && detections.length > 0) {
      setSelected(detections[0]);
    } else if (selected && !detections.some((d) => d.id === selected.id) && detections.length > 0) {
      setSelected(detections[0]);
    }
  }, [detections, selected]);

  if (!data) return null;

  const activeTarget = selected ?? detections[0] ?? null;

  const handleSimulate = async () => {
    const fresh = await simulateDetection();
    if (fresh) {
      setSelected(fresh);
    }
  };

  const countByType = (type: ObjectType) =>
    detections.filter((d) => d.object_type === type).length;

  const totalDet = Math.max(detections.length, 1);
  const speciesGroups: Array<{
    type: ObjectType;
    count: number;
    desc: string;
    color: string;
    bar: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      type: 'Target Fish',
      count: countByType('Target Fish'),
      desc: 'Approved selective collection targets (Mackerel, Pomfret, Snapper demo profiles)',
      color: 'text-emerald-600 dark:text-emerald-400',
      bar: 'bg-emerald-500',
      icon: CheckCircle2,
    },
    {
      type: 'Non-Target Object',
      count: countByType('Non-Target Object'),
      desc: 'Protected marine fauna or debris — triggers Smart Mode intake bypass',
      color: 'text-amber-600 dark:text-amber-400',
      bar: 'bg-amber-500',
      icon: ShieldAlert,
    },
    {
      type: 'Unknown Marine Object',
      count: countByType('Unknown Marine Object'),
      desc: 'Low-confidence or distant silhouettes held in optical tracking queue',
      color: 'text-cyan-600 dark:text-cyan-400',
      bar: 'bg-cyan-500',
      icon: HelpCircle,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + CTA */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Fish Detection Engine
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Simulated computer-vision classification pipeline designed for edge TensorRT / ESP32-CAM integration.
          </p>
        </div>

        <button
          type="button"
          disabled={busyAction !== null}
          onClick={() => void handleSimulate()}
          className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-cyan-600 hover:bg-cyan-500 text-white transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shadow-md shadow-cyan-500/20 disabled:opacity-60"
        >
          <ScanEye className="w-4 h-4" />
          SIMULATE DETECTION
        </button>
      </div>

      {/* Explicit Demo Data Disclosure */}
      <div className="rounded-xl px-4 py-3 border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-200 text-xs flex items-center gap-2.5">
        <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500" />
        <span>
          <strong>DEMO DATA NOTICE:</strong> All target classifications, bounding boxes, and confidence scores below are software-simulated outputs for hackathon demonstration. Connect an edge vision model to enable live inference.
        </span>
      </div>

      {/* Main Split: Camera Preview + Active Target Telemetry & Species Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <section className="xl:col-span-2 marine-panel rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Detection Camera Preview
            </h2>
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
              STATUS: {data.summary.ai_detection_status} · DEMO DATA
            </span>
          </div>

          <UnderwaterMonitor
            detections={detections}
            sensors={data.sensors}
            gateStatus={data.gate.status}
            selectedId={activeTarget?.id}
            onSelectDetection={(det) => setSelected(det)}
          />

          {/* Selected Target Inspection Strip */}
          {activeTarget && (
            <div className="pt-2 border-t border-slate-200 dark:border-cyan-950/80 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              <div>
                <div className="text-slate-500 dark:text-slate-400">Target ID</div>
                <div className="mt-0.5 font-mono font-bold text-slate-900 dark:text-white">
                  {activeTarget.target_id}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Classification</div>
                <div className="mt-0.5 font-semibold text-cyan-700 dark:text-cyan-300">
                  {activeTarget.object_type}
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Confidence</div>
                <div className="mt-0.5 font-mono font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {activeTarget.confidence.toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Est. Size</div>
                <div className="mt-0.5 font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                  {activeTarget.estimated_size_cm.toFixed(1)} cm
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Est. Distance</div>
                <div className="mt-0.5 font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                  {activeTarget.estimated_distance.toFixed(2)} m
                </div>
              </div>
              <div>
                <div className="text-slate-500 dark:text-slate-400">Timestamp</div>
                <div className="mt-0.5 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                  {new Date(activeTarget.created_at).toLocaleTimeString()}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Species Identification Panel */}
        <section className="marine-panel rounded-xl p-5 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Species Identification
              </h2>
              <span className="text-[11px] font-mono text-amber-500 font-semibold">DEMO DATA</span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Selective classification breakdown distinguishing harvest targets from protected marine life.
            </p>

            <div className="mt-5 space-y-4">
              {speciesGroups.map((group) => {
                const Icon = group.icon;
                const pct = Math.round((group.count / totalDet) * 100);
                return (
                  <div key={group.type} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`font-semibold inline-flex items-center gap-1.5 ${group.color}`}>
                        <Icon className="w-3.5 h-3.5" />
                        {group.type}
                      </span>
                      <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
                        {group.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                      <div style={{ width: `${pct}%` }} className={`h-full rounded-full ${group.bar}`} />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      {group.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {activeTarget && (
            <div className="pt-4 border-t border-slate-200 dark:border-cyan-950/80 space-y-1.5 text-xs">
              <div className="text-slate-500 dark:text-slate-400">Active Profile Label</div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {activeTarget.species_label}
              </div>
              <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                Status: {activeTarget.detection_status} · Source: Simulated Inference
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Detection Feed Table */}
      <section className="marine-panel rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Recent Detection Log (Demo Data)
          </h2>
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
            Showing {detections.length} records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-cyan-950 text-slate-500 dark:text-slate-400 font-medium">
                <th className="py-2.5 pr-4">Target ID</th>
                <th className="py-2.5 pr-4">Object Type</th>
                <th className="py-2.5 pr-4">Demo Profile</th>
                <th className="py-2.5 pr-4 text-right">Confidence</th>
                <th className="py-2.5 pr-4 text-right">Est. Size</th>
                <th className="py-2.5 pr-4 text-right">Distance</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-cyan-950/60">
              {detections.map((det) => {
                const isSelected = activeTarget?.id === det.id;
                return (
                  <tr
                    key={det.id}
                    onClick={() => setSelected(det)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-cyan-500/10'
                        : 'hover:bg-slate-100/70 dark:hover:bg-slate-800/40'
                    }`}
                  >
                    <td className="py-2.5 pr-4 font-mono font-semibold text-slate-900 dark:text-white">
                      {det.target_id}
                    </td>
                    <td className="py-2.5 pr-4">
                      <span
                        className={`font-semibold ${
                          det.object_type === 'Target Fish'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : det.object_type === 'Non-Target Object'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-cyan-600 dark:text-cyan-400'
                        }`}
                      >
                        {det.object_type}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">
                      {det.species_label}
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                      {det.confidence.toFixed(1)}%
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {det.estimated_size_cm.toFixed(1)} cm
                    </td>
                    <td className="py-2.5 pr-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {det.estimated_distance.toFixed(2)} m
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {det.detection_status}
                    </td>
                    <td className="py-2.5 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {new Date(det.created_at).toLocaleTimeString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
