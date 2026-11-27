import React from 'react';
import { motion } from 'motion/react';
import type { ChamberReading, GateStatus } from '../shared/types';

interface ChamberVisualProps {
  chamber: ChamberReading;
  gateStatus: GateStatus;
}

export function ChamberVisual({ chamber, gateStatus }: ChamberVisualProps) {
  const fillPct = Math.min(Math.max(chamber.percentage, 6), 100);
  const fishCount = Math.max(2, Math.min(12, Math.round(chamber.percentage / 8.5)));

  const statusAccent =
    chamber.status === 'CAPACITY WARNING'
      ? { water: 'from-rose-500/45 via-amber-500/35 to-cyan-900/80', line: 'border-rose-400', text: 'text-rose-400' }
      : chamber.status === 'HIGH'
        ? { water: 'from-amber-500/40 via-cyan-600/45 to-cyan-950/85', line: 'border-amber-400', text: 'text-amber-400' }
        : { water: 'from-cyan-400/40 via-teal-500/40 to-[#062442]/90', line: 'border-cyan-400', text: 'text-cyan-300' };

  return (
    <div
      data-testid="chamber-visual"
      className="relative w-full h-[300px] sm:h-[340px] rounded-xl border border-cyan-900/50 bg-[#041122] overflow-hidden p-4 flex flex-col justify-between"
    >
      {/* Top Chamber Technical Header */}
      <div className="relative z-20 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-300">
        <span>SUBSEA COLLECTION CHAMBER · UNIT 01</span>
        <span className="text-amber-300 font-semibold">SIMULATED TELEMETRY</span>
      </div>

      {/* Main Chamber Tank Cross-Section */}
      <div className="relative flex-1 my-3 rounded-lg border-2 border-cyan-500/35 bg-[#030d1b] overflow-hidden">
        {/* Intake Gate Slot on Left Wall */}
        <div className="absolute left-0 top-6 bottom-6 w-2.5 bg-slate-800 z-20 flex flex-col justify-center">
          <motion.div
            animate={{ height: gateStatus === 'OPEN' ? '62%' : gateStatus === 'MOVING' ? '34%' : '8%' }}
            transition={{ duration: 0.5 }}
            className={`w-full rounded-r ${
              gateStatus === 'OPEN'
                ? 'bg-emerald-400'
                : gateStatus === 'MOVING'
                  ? 'bg-amber-400'
                  : 'bg-slate-600'
            }`}
          />
        </div>

        {/* 85% Capacity Warning Line */}
        <div
          style={{ bottom: '85%' }}
          className="absolute left-0 right-0 border-t border-dashed border-rose-400/60 z-20 pointer-events-none flex justify-end pr-2"
        >
          <span className="text-[9px] font-mono text-rose-300 bg-[#041122]/85 px-1.5 -mt-2">
            85% CAPACITY WARNING
          </span>
        </div>

        {/* 65% High Line */}
        <div
          style={{ bottom: '65%' }}
          className="absolute left-0 right-0 border-t border-dashed border-amber-400/35 z-10 pointer-events-none flex justify-end pr-2"
        >
          <span className="text-[9px] font-mono text-amber-300/80 bg-[#041122]/80 px-1.5 -mt-2">
            65% HIGH
          </span>
        </div>

        {/* Dynamic Water & Biomass Level */}
        <motion.div
          animate={{ height: `${fillPct}%` }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className={`absolute bottom-0 left-0 right-0 bg-gradient-to-b ${statusAccent.water} border-t-2 ${statusAccent.line}`}
        >
          {/* Animated Wave Crest */}
          <div className="absolute -top-2.5 left-0 w-[200%] h-3 opacity-60 animate-wave-slide pointer-events-none">
            <svg viewBox="0 0 400 16" preserveAspectRatio="none" className="w-full h-full">
              <path
                d="M0 8 Q 25 2, 50 8 T 100 8 T 150 8 T 200 8 T 250 8 T 300 8 T 350 8 T 400 8 L 400 16 L 0 16 Z"
                fill="rgba(34, 211, 238, 0.35)"
              />
            </svg>
          </div>

          {/* Abstract Collected Fish Representations */}
          <div className="relative w-full h-full overflow-hidden">
            {Array.from({ length: fishCount }).map((_, idx) => {
              const rowPct = 16 + ((idx * 23) % 68);
              const leftPct = 10 + ((idx * 17) % 74);
              const flip = idx % 2 === 0;
              return (
                <motion.div
                  key={idx}
                  animate={{
                    x: [0, flip ? 14 : -14, 0],
                    y: [0, idx % 3 === 0 ? -5 : 5, 0],
                  }}
                  transition={{
                    duration: 3.4 + (idx % 4) * 0.9,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{ top: `${rowPct}%`, left: `${leftPct}%` }}
                  className="absolute text-cyan-100/75"
                >
                  <svg
                    viewBox="0 0 60 24"
                    className="w-9 h-4"
                    style={{ transform: flip ? 'scaleX(-1)' : undefined }}
                    aria-hidden="true"
                  >
                    <path
                      d="M12 12 C18 4, 34 3, 47 10 C52 7, 56 5, 59 4 C57 9, 57 15, 59 20 C56 19, 52 17, 47 14 C34 21, 18 20, 12 12 Z"
                      fill="currentColor"
                    />
                  </svg>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Center Load Readout Overlay */}
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center pointer-events-none">
          <div className="px-4 py-2 rounded-lg bg-[#041224]/82 border border-cyan-500/30 backdrop-blur-sm text-center">
            <div className="font-mono font-bold text-2xl sm:text-3xl text-white tabular-nums">
              {chamber.load_kg.toFixed(1)}
              <span className="text-sm font-normal text-slate-400 ml-1">kg</span>
            </div>
            <div className={`font-mono text-xs font-semibold tabular-nums ${statusAccent.text}`}>
              {chamber.percentage.toFixed(1)}% · {chamber.status}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legend */}
      <div className="relative z-20 flex items-center justify-between text-[11px] font-mono text-slate-400 tabular-nums">
        <span>INTAKE HATCH: {gateStatus}</span>
        <span>MAX CAPACITY: {chamber.capacity_kg} kg</span>
      </div>
    </div>
  );
}
