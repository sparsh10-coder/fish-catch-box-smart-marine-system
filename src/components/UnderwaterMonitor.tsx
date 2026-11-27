import React, { useState } from 'react';
import { motion } from 'motion/react';
import type { DetectionRecord, EnvironmentSensors, GateStatus } from '../shared/types';

const UNDERWATER_BACKDROP = '/src/assets/images/underwater_camera_feed_1795787425658.jpg';

interface UnderwaterMonitorProps {
  detections: DetectionRecord[];
  sensors?: EnvironmentSensors;
  gateStatus?: GateStatus;
  selectedId?: string | null;
  onSelectDetection?: (det: DetectionRecord) => void;
  compact?: boolean;
}

const AMBIENT_FISH = [
  { id: 'amb-1', top: '26%', delay: 0, duration: 15, scale: 0.9, dir: 1 },
  { id: 'amb-2', top: '44%', delay: 2.5, duration: 18, scale: 0.72, dir: -1 },
  { id: 'amb-3', top: '64%', delay: 5, duration: 16, scale: 1.05, dir: 1 },
  { id: 'amb-4', top: '34%', delay: 8, duration: 20, scale: 0.65, dir: -1 },
];

function FishSilhouette({ flip = false, className = '' }: { flip?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 80 34"
      className={className}
      style={{ transform: flip ? 'scaleX(-1)' : undefined }}
      aria-hidden="true"
    >
      <path
        d="M18 17 C26 6, 48 5, 65 15 C71 11, 76 8, 79 6 C77 12, 77 22, 79 28 C76 26, 71 23, 65 19 C48 29, 26 28, 18 17 Z"
        fill="currentColor"
      />
      <circle cx="27" cy="15" r="2" fill="#061224" opacity="0.65" />
    </svg>
  );
}

export function UnderwaterMonitor({
  detections,
  sensors,
  gateStatus = 'CLOSED',
  selectedId,
  onSelectDetection,
  compact = false,
}: UnderwaterMonitorProps) {
  const [imgError, setImgError] = useState(false);
  const activeDetections = detections.slice(0, compact ? 3 : 4);

  return (
    <div
      data-testid="underwater-monitor"
      className={`relative w-full overflow-hidden rounded-xl border border-cyan-500/25 bg-[#031326] select-none ${
        compact ? 'h-[290px] sm:h-[330px]' : 'h-[340px] sm:h-[420px]'
      }`}
    >
      {/* Realistic Deep-Ocean Optical Camera Backdrop */}
      {!imgError ? (
        <img
          src={UNDERWATER_BACKDROP}
          alt="Simulated underwater ROV camera view"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, rgba(14, 165, 233, 0.35), rgba(4, 24, 48, 0.96) 65%)',
          }}
        />
      )}

      {/* Subtle underwater tint + contrast scrim for legible HUD overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#030d1d]/90 via-[#041830]/35 to-[#031226]/65" />

      {/* Gentle caustic light shimmer */}
      <div
        className="absolute -inset-8 pointer-events-none animate-caustic"
        style={{
          background:
            'radial-gradient(circle at 48% 12%, rgba(56, 189, 248, 0.22), transparent 52%)',
        }}
      />

      {/* Calibrated Detection Zone Grid */}
      <div className="absolute inset-5 sm:inset-8 border border-dashed border-cyan-400/35 rounded-lg pointer-events-none">
        <div className="absolute -top-2.5 left-3 px-2 py-0.5 rounded bg-[#041428]/90 text-[10px] font-mono text-cyan-300 tracking-wider">
          SELECTIVE DETECTION ZONE · 1.0m – 8.5m
        </div>
        {/* Corner brackets */}
        <span className="absolute -top-px -left-px w-4 h-4 border-t-2 border-l-2 border-cyan-400" />
        <span className="absolute -top-px -right-px w-4 h-4 border-t-2 border-r-2 border-cyan-400" />
        <span className="absolute -bottom-px -left-px w-4 h-4 border-b-2 border-l-2 border-cyan-400" />
        <span className="absolute -bottom-px -right-px w-4 h-4 border-b-2 border-r-2 border-cyan-400" />

        {/* Center reticle */}
        <div className="absolute inset-0 flex items-center justify-center opacity-25">
          <div className="w-12 h-px bg-cyan-300" />
          <div className="h-12 w-px bg-cyan-300 -ml-6" />
        </div>
      </div>

      {/* Animated Ambient Swimming Fish Silhouettes */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {AMBIENT_FISH.map((fish) => (
          <motion.div
            key={fish.id}
            initial={{ x: fish.dir === 1 ? '-12%' : '112%' }}
            animate={{ x: fish.dir === 1 ? '112%' : '-12%' }}
            transition={{
              duration: fish.duration,
              delay: fish.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{ top: fish.top }}
            className="absolute w-16 text-cyan-200/30"
          >
            <FishSilhouette
              flip={fish.dir === 1}
              className="w-full h-auto"
            />
          </motion.div>
        ))}
      </div>

      {/* Live Target Tracking Bounding Boxes */}
      {activeDetections.map((det, idx) => {
        const isTarget = det.object_type === 'Target Fish';
        const isNonTarget = det.object_type === 'Non-Target Object';
        const isSelected = selectedId === det.id || (!selectedId && idx === 0);

        const borderColor = isTarget
          ? 'border-emerald-400'
          : isNonTarget
            ? 'border-amber-400'
            : 'border-cyan-400';
        const labelBg = isTarget
          ? 'bg-emerald-950/90 text-emerald-200 border-emerald-400/50'
          : isNonTarget
            ? 'bg-amber-950/90 text-amber-200 border-amber-400/50'
            : 'bg-slate-900/90 text-cyan-200 border-cyan-400/50';
        const fishTint = isTarget
          ? 'text-emerald-300/80'
          : isNonTarget
            ? 'text-amber-300/75'
            : 'text-cyan-300/70';

        // Keep boxes safely inside visible stage
        const leftPct = Math.min(Math.max(det.bbox.x, 10), 68);
        const topPct = Math.min(Math.max(det.bbox.y, 18), 66);

        return (
          <motion.button
            key={det.id}
            type="button"
            onClick={() => onSelectDetection?.(det)}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{
              opacity: 1,
              scale: 1,
              y: [0, idx % 2 === 0 ? -4 : 4, 0],
            }}
            transition={{
              opacity: { duration: 0.25 },
              scale: { duration: 0.25 },
              y: { duration: 4 + idx, repeat: Infinity, ease: 'easeInOut' },
            }}
            style={{
              left: `${leftPct}%`,
              top: `${topPct}%`,
              width: `${Math.max(det.bbox.w, 18)}%`,
              minWidth: '128px',
              minHeight: '64px',
            }}
            aria-label={`Inspect ${det.object_type} ${det.target_id} at ${det.estimated_distance} meters`}
            className={`absolute rounded border-2 ${borderColor} ${
              isSelected ? 'ring-2 ring-white/50 bg-white/5 z-20' : 'bg-transparent z-10 hover:bg-white/5'
            } transition-colors cursor-crosshair flex items-center justify-center p-2`}
          >
            {/* Target Label Header */}
            <div
              className={`absolute -top-6 left-0 px-1.5 py-0.5 rounded border text-[10px] font-mono font-semibold whitespace-nowrap tabular-nums ${labelBg}`}
            >
              {det.target_id} · {det.confidence}%
            </div>

            {/* Silhouette inside tracking box */}
            <FishSilhouette flip={idx % 2 === 0} className={`w-14 h-7 ${fishTint}`} />

            {/* Distance & Classification Footer */}
            <div className="absolute -bottom-5 left-0 px-1.5 py-0.5 rounded bg-[#041122]/90 text-[10px] font-mono text-slate-200 whitespace-nowrap tabular-nums">
              {det.object_type} · {det.estimated_distance}m
            </div>
          </motion.button>
        );
      })}

      {/* Top HUD Telemetry Bar */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums pointer-events-none">
        <div className="px-2.5 py-1 rounded bg-[#041122]/85 border border-cyan-500/30 text-cyan-200 flex items-center gap-2">
          <span>CAM-01 SUBSEA OPTICAL</span>
          <span className="text-cyan-500/60">|</span>
          <span className="text-amber-300 font-semibold">DEMO DATA</span>
        </div>

        <div className="px-2.5 py-1 rounded bg-[#041122]/85 border border-cyan-500/30 text-slate-200 hidden sm:flex items-center gap-3">
          <span>DEPTH {sensors?.depth_m.toFixed(1) ?? '14.6'}m</span>
          <span className="text-slate-600">·</span>
          <span>TEMP {sensors?.water_temp_c.toFixed(1) ?? '22.4'}°C</span>
          <span className="text-slate-600">·</span>
          <span
            className={
              gateStatus === 'OPEN'
                ? 'text-emerald-400 font-semibold'
                : gateStatus === 'MOVING'
                  ? 'text-amber-400 font-semibold'
                  : 'text-cyan-300'
            }
          >
            GATE {gateStatus}
          </span>
        </div>
      </div>

      {/* Bottom Scale Bar */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-slate-300/90 tabular-nums pointer-events-none">
        <span className="px-2 py-0.5 rounded bg-[#041122]/80">
          TURBIDITY {sensors?.turbidity_ntu.toFixed(1) ?? '3.1'} NTU · CURRENT {sensors?.current_speed_ms.toFixed(2) ?? '0.64'} m/s
        </span>
        <span className="px-2 py-0.5 rounded bg-[#041122]/80">
          ACTIVE TRACKS: {activeDetections.length}
        </span>
      </div>
    </div>
  );
}
