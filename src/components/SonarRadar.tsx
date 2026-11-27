import React, { useState } from 'react';
import type { SonarReading, SonarTargetBlip } from '../shared/types';

interface SonarRadarProps {
  reading: SonarReading;
  size?: number;
  isScanning?: boolean;
  onSelectBlip?: (blip: SonarTargetBlip) => void;
}

export function SonarRadar({
  reading,
  size = 340,
  isScanning = true,
  onSelectBlip,
}: SonarRadarProps) {
  const [activeBlip, setActiveBlip] = useState<SonarTargetBlip | null>(
    reading.targets[0] ?? null
  );

  const center = 170;
  const maxRadius = 148;
  const maxRangeM = 10;

  const rings = [2, 4, 6, 8, 10];

  const handleSelect = (blip: SonarTargetBlip) => {
    setActiveBlip(blip);
    onSelectBlip?.(blip);
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div
        data-testid="sonar-radar"
        className="relative flex items-center justify-center w-full"
        style={{ maxWidth: size }}
      >
        <svg
          viewBox="0 0 340 340"
          className="w-full h-auto drop-shadow-[0_0_24px_rgba(6,182,212,0.16)]"
          role="img"
          aria-label={`Circular sonar radar showing ${reading.target_count} detected underwater targets`}
        >
          <defs>
            <radialGradient id="sonarBg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#082842" />
              <stop offset="68%" stopColor="#04182b" />
              <stop offset="100%" stopColor="#020c18" />
            </radialGradient>
            <linearGradient id="sweepGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="rgba(6, 182, 212, 0)" />
              <stop offset="100%" stopColor="rgba(34, 211, 238, 0.42)" />
            </linearGradient>
          </defs>

          {/* Outer Bezel */}
          <circle
            cx={center}
            cy={center}
            r={maxRadius + 10}
            fill="#041224"
            stroke="rgba(56, 189, 248, 0.28)"
            strokeWidth="1.5"
          />

          {/* Radar Screen Field */}
          <circle
            cx={center}
            cy={center}
            r={maxRadius}
            fill="url(#sonarBg)"
            stroke="rgba(34, 211, 238, 0.4)"
            strokeWidth="1.2"
          />

          {/* Primary Detection Zone Wedge (Forward Intake Corridor -40deg to +40deg) */}
          <path
            d={`M ${center} ${center} L ${center - 95} ${center - 113} A ${maxRadius} ${maxRadius} 0 0 1 ${center + 95} ${center - 113} Z`}
            fill="rgba(20, 184, 166, 0.11)"
            stroke="rgba(45, 212, 191, 0.35)"
            strokeDasharray="4 4"
            strokeWidth="1"
          />

          {/* Distance Rings */}
          {rings.map((meters) => {
            const r = (meters / maxRangeM) * maxRadius;
            return (
              <g key={meters}>
                <circle
                  cx={center}
                  cy={center}
                  r={r}
                  fill="none"
                  stroke="rgba(56, 189, 248, 0.2)"
                  strokeWidth="1"
                />
                <text
                  x={center + 4}
                  y={center - r + 11}
                  fill="rgba(148, 163, 184, 0.85)"
                  fontSize="9"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {meters}m
                </text>
              </g>
            );
          })}

          {/* Crosshair Axes */}
          <line
            x1={center}
            y1={center - maxRadius}
            x2={center}
            y2={center + maxRadius}
            stroke="rgba(56, 189, 248, 0.18)"
            strokeWidth="1"
          />
          <line
            x1={center - maxRadius}
            y1={center}
            x2={center + maxRadius}
            y2={center}
            stroke="rgba(56, 189, 248, 0.18)"
            strokeWidth="1"
          />
          <line
            x1={center - maxRadius * 0.707}
            y1={center - maxRadius * 0.707}
            x2={center + maxRadius * 0.707}
            y2={center + maxRadius * 0.707}
            stroke="rgba(56, 189, 248, 0.1)"
            strokeWidth="1"
          />
          <line
            x1={center + maxRadius * 0.707}
            y1={center - maxRadius * 0.707}
            x2={center - maxRadius * 0.707}
            y2={center + maxRadius * 0.707}
            stroke="rgba(56, 189, 248, 0.1)"
            strokeWidth="1"
          />

          {/* Cardinal Bearings */}
          <text x={center} y="16" textAnchor="middle" fill="#67e8f9" fontSize="10" fontFamily="JetBrains Mono, monospace">
            000° FWD
          </text>
          <text x="326" y={center + 3} textAnchor="end" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono, monospace">
            090°
          </text>
          <text x={center} y="333" textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono, monospace">
            180°
          </text>
          <text x="14" y={center + 3} textAnchor="start" fill="#94a3b8" fontSize="9" fontFamily="JetBrains Mono, monospace">
            270°
          </text>

          {/* Animated Scanning Beam */}
          {isScanning && (
            <g className="animate-sonar-sweep" style={{ transformOrigin: `${center}px ${center}px` }}>
              <path
                d={`M ${center} ${center} L ${center} ${center - maxRadius} A ${maxRadius} ${maxRadius} 0 0 1 ${
                  center + maxRadius * 0.64
                } ${center - maxRadius * 0.77} Z`}
                fill="url(#sweepGrad)"
              />
              <line
                x1={center}
                y1={center}
                x2={center}
                y2={center - maxRadius}
                stroke="#22d3ee"
                strokeWidth="2"
              />
            </g>
          )}

          {/* Chamber Center Node */}
          <circle cx={center} cy={center} r="5" fill="#22d3ee" />
          <circle cx={center} cy={center} r="9" fill="none" stroke="#22d3ee" strokeOpacity="0.45" strokeWidth="1" />

          {/* Target Echo Blips */}
          {reading.targets.map((blip) => {
            const rad = ((blip.angleDeg - 90) * Math.PI) / 180;
            const r = Math.min(blip.distanceM / maxRangeM, 0.94) * maxRadius;
            const cx = center + r * Math.cos(rad);
            const cy = center + r * Math.sin(rad);
            const isSelected = activeBlip?.id === blip.id;

            const fill =
              blip.classification === 'Target Fish'
                ? '#10b981'
                : blip.classification === 'Non-Target Object'
                  ? '#f59e0b'
                  : '#38bdf8';

            return (
              <g
                key={blip.id}
                onClick={() => handleSelect(blip)}
                className="cursor-pointer"
                role="button"
                tabIndex={0}
                aria-label={`Sonar echo ${blip.id}, ${blip.classification} at ${blip.distanceM} meters`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelect(blip);
                  }
                }}
              >
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 11 : 8}
                  fill={fill}
                  fillOpacity={isSelected ? 0.3 : 0.16}
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r={isSelected ? 5 : 4}
                  fill={fill}
                  stroke={isSelected ? '#ffffff' : 'none'}
                  strokeWidth="1.5"
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected Echo Readout */}
      {activeBlip && (
        <div className="w-full rounded-lg px-3.5 py-2.5 bg-slate-100/90 dark:bg-[#08172d] border border-slate-200 dark:border-cyan-900/50 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-cyan-700 dark:text-cyan-300">{activeBlip.id}</span>
            <span className="text-slate-400">·</span>
            <span className="text-slate-700 dark:text-slate-200">{activeBlip.classification}</span>
          </div>
          <div className="flex items-center gap-3 text-slate-600 dark:text-slate-400">
            <span>{activeBlip.distanceM.toFixed(2)}m</span>
            <span>{activeBlip.angleDeg.toFixed(0)}°</span>
            <span>{activeBlip.strength.toFixed(0)} dB</span>
          </div>
        </div>
      )}
    </div>
  );
}
