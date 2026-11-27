import type {
  AnalyticsPayload,
  AnalyticsTimePoint,
  ChamberReading,
  ChamberStatus,
  DensityLevel,
  DetectionRecord,
  DeviceRecord,
  GateEvent,
  GateStatus,
  ObjectType,
  OperatingMode,
  SimulationSpeed,
  SonarReading,
  SonarTargetBlip,
  SystemEvent,
} from './types';

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function roundTo(value: number, decimals = 1): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

export function calculateChamberPercentage(loadKg: number, capacityKg: number): number {
  if (capacityKg <= 0) return 0;
  return roundTo(clamp((loadKg / capacityKg) * 100, 0, 100), 1);
}

export function classifyChamberStatus(percentage: number): ChamberStatus {
  if (percentage >= 85) return 'CAPACITY WARNING';
  if (percentage >= 65) return 'HIGH';
  if (percentage >= 35) return 'MODERATE';
  return 'NORMAL';
}

export function classifyDensity(targetCount: number): DensityLevel {
  if (targetCount >= 9) return 'DENSE SCHOOL';
  if (targetCount >= 6) return 'HIGH';
  if (targetCount >= 3) return 'MODERATE';
  return 'LOW';
}

export function simulationSpeedToMs(speed: SimulationSpeed): number {
  switch (speed) {
    case 'SLOW':
      return 8000;
    case 'FAST':
      return 2500;
    case 'NORMAL':
    default:
      return 4500;
  }
}

export function calculateSystemHealth(devices: DeviceRecord[]): number {
  if (devices.length === 0) return 0;
  const total = devices.reduce((sum, device) => {
    if (device.status === 'OFFLINE') return sum + 0;
    if (device.status === 'DEGRADED') return sum + Math.min(device.health_percentage, 70);
    return sum + device.health_percentage;
  }, 0);
  return roundTo(total / devices.length, 1);
}

const TARGET_FISH_SPECIES = [
  'Indian Mackerel (Demo)',
  'Silver Pomfret (Demo)',
  'Coastal Snapper (Demo)',
  'Pelagic Tuna Juvenile (Demo)',
  'King Seer Fish (Demo)',
];

const NON_TARGET_SPECIES = [
  'Juvenile Reef Turtle (Protected)',
  'Moon Jellyfish (Non-Target)',
  'Drifting Kelp Cluster',
  'Marine Debris / Buoy Line',
];

const UNKNOWN_SPECIES = [
  'Unclassified Pelagic Silhouette',
  'Mid-Water Acoustic Anomaly',
  'Low-Visibility Marine Fauna',
];

export function generateSimulatedDetection(
  rng: () => number = Math.random,
  nowIso: string = new Date().toISOString()
): DetectionRecord {
  const roll = rng();
  let object_type: ObjectType;
  let species_label: string;
  let confidence: number;
  let detection_status: DetectionRecord['detection_status'];

  if (roll < 0.62) {
    object_type = 'Target Fish';
    species_label = TARGET_FISH_SPECIES[Math.floor(rng() * TARGET_FISH_SPECIES.length)];
    confidence = roundTo(84 + rng() * 14.5, 1);
    detection_status = confidence >= 90 ? 'IDENTIFIED' : 'TRACKING';
  } else if (roll < 0.84) {
    object_type = 'Non-Target Object';
    species_label = NON_TARGET_SPECIES[Math.floor(rng() * NON_TARGET_SPECIES.length)];
    confidence = roundTo(78 + rng() * 17, 1);
    detection_status = 'BYPASS_PROTECTED';
  } else {
    object_type = 'Unknown Marine Object';
    species_label = UNKNOWN_SPECIES[Math.floor(rng() * UNKNOWN_SPECIES.length)];
    confidence = roundTo(54 + rng() * 22, 1);
    detection_status = 'TRACKING';
  }

  const numCode = Math.floor(1000 + rng() * 9000);
  const target_id = `TGT-${numCode}`;
  const estimated_distance = roundTo(1.2 + rng() * 7.6, 2);
  const estimated_size_cm = roundTo(18 + rng() * 48, 1);

  const x = roundTo(14 + rng() * 62, 1);
  const y = roundTo(20 + rng() * 52, 1);
  const w = roundTo(14 + rng() * 10, 1);
  const h = roundTo(11 + rng() * 8, 1);

  return {
    id: `det_${Date.now()}_${Math.floor(rng() * 100000)}`,
    target_id,
    object_type,
    species_label,
    confidence,
    estimated_size_cm,
    estimated_distance,
    detection_status,
    bbox: { x, y, w, h },
    is_simulated: true,
    created_at: nowIso,
  };
}

export function generateSimulatedSonarReading(
  rng: () => number = Math.random,
  nowIso: string = new Date().toISOString()
): SonarReading {
  const targetCount = Math.floor(2 + rng() * 9);
  const targets: SonarTargetBlip[] = [];

  for (let i = 0; i < targetCount; i++) {
    const angleDeg = roundTo(rng() * 360, 1);
    const distanceM = roundTo(1.1 + rng() * 8.4, 2);
    const strength = roundTo(45 + rng() * 52, 1);
    const roll = rng();
    const classification: ObjectType =
      roll < 0.65
        ? 'Target Fish'
        : roll < 0.85
          ? 'Non-Target Object'
          : 'Unknown Marine Object';
    targets.push({
      id: `ECO-${Math.floor(100 + rng() * 899)}`,
      angleDeg,
      distanceM,
      strength,
      classification,
      sizeCm: roundTo(16 + rng() * 44, 1),
    });
  }

  const nearest = targets.reduce((min, item) => Math.min(min, item.distanceM), 10);
  const avgStrength =
    targets.length > 0
      ? roundTo(targets.reduce((acc, item) => acc + item.strength, 0) / targets.length, 1)
      : 0;

  return {
    id: `snr_${Date.now()}_${Math.floor(rng() * 100000)}`,
    target_count: targetCount,
    estimated_density: classifyDensity(targetCount),
    target_distance: nearest,
    detection_intensity: avgStrength,
    scan_status: targetCount >= 7 ? 'HIGH_ACTIVITY' : 'NOMINAL',
    targets,
    is_simulated: true,
    created_at: nowIso,
  };
}

export interface SmartGateDecision {
  shouldAct: boolean;
  nextStatus: GateStatus;
  reason: string;
}

export function evaluateSmartGateDecision(params: {
  mode: OperatingMode;
  currentGateStatus: GateStatus;
  chamberPercentage: number;
  latestDetection: DetectionRecord | null;
  confidenceThreshold: number;
}): SmartGateDecision {
  const { mode, currentGateStatus, chamberPercentage, latestDetection, confidenceThreshold } = params;

  if (mode !== 'SMART') {
    return {
      shouldAct: false,
      nextStatus: currentGateStatus,
      reason: 'Manual Mode active — awaiting operator command',
    };
  }

  if (chamberPercentage >= 85) {
    if (currentGateStatus !== 'CLOSED') {
      return {
        shouldAct: true,
        nextStatus: 'CLOSED',
        reason: 'Chamber reached CAPACITY WARNING threshold (>= 85%); closing intake gate',
      };
    }
    return {
      shouldAct: false,
      nextStatus: 'CLOSED',
      reason: 'Intake gate held closed due to chamber capacity warning',
    };
  }

  if (!latestDetection) {
    return {
      shouldAct: false,
      nextStatus: currentGateStatus,
      reason: 'No active target in intake zone',
    };
  }

  if (
    latestDetection.object_type === 'Target Fish' &&
    latestDetection.confidence >= confidenceThreshold &&
    latestDetection.estimated_distance <= 5.5
  ) {
    if (currentGateStatus !== 'OPEN') {
      return {
        shouldAct: true,
        nextStatus: 'OPEN',
        reason: `Target Fish ${latestDetection.target_id} confirmed (${latestDetection.confidence}% confidence at ${latestDetection.estimated_distance}m)`,
      };
    }
    return {
      shouldAct: false,
      nextStatus: 'OPEN',
      reason: 'Gate open for confirmed target fish entry',
    };
  }

  if (latestDetection.object_type !== 'Target Fish' && currentGateStatus === 'OPEN') {
    return {
      shouldAct: true,
      nextStatus: 'CLOSED',
      reason: `Protective bypass triggered for ${latestDetection.object_type} (${latestDetection.target_id})`,
    };
  }

  return {
    shouldAct: false,
    nextStatus: currentGateStatus,
    reason: 'Monitoring underwater corridor',
  };
}

export function escapeCsvCell(value: string | number | boolean | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const formulaSafe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  if (/[",\n\r]/.test(formulaSafe)) {
    return `"${formulaSafe.replace(/"/g, '""')}"`;
  }
  return formulaSafe;
}

export function buildAnalyticsCsv(payload: AnalyticsPayload): string {
  const headers = [
    'Period Label',
    'Date',
    'Target Detections',
    'Non-Target Detections',
    'Chamber Load (kg)',
    'Gate Operations',
    'System Events',
  ];

  const rows = payload.series.map((point) =>
    [
      point.label,
      point.date,
      point.target_detections,
      point.non_target_detections,
      point.chamber_load_kg,
      point.gate_operations,
      point.system_events,
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}

export function buildAnalyticsPayload(params: {
  view: 'daily' | 'weekly';
  dateFrom?: string;
  dateTo?: string;
  detections: DetectionRecord[];
  chamberReadings: ChamberReading[];
  gateEvents: GateEvent[];
  systemEvents: SystemEvent[];
  referenceDate?: Date;
}): AnalyticsPayload {
  const {
    view,
    detections,
    chamberReadings,
    gateEvents,
    systemEvents,
    referenceDate = new Date(),
  } = params;

  const bucketCount = view === 'weekly' ? 7 : 8;
  const series: AnalyticsTimePoint[] = [];

  if (view === 'weekly') {
    for (let i = bucketCount - 1; i >= 0; i--) {
      const d = new Date(referenceDate);
      d.setDate(d.getDate() - i);
      const isoDate = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

      const dayDetections = detections.filter((item) => item.created_at.slice(0, 10) === isoDate);
      const dayChamber = chamberReadings.filter((item) => item.created_at.slice(0, 10) === isoDate);
      const dayGates = gateEvents.filter((item) => item.created_at.slice(0, 10) === isoDate);
      const dayEvents = systemEvents.filter((item) => item.created_at.slice(0, 10) === isoDate);

      const baselineOffset = (bucketCount - i) * 3;
      const targetDet =
        dayDetections.filter((x) => x.object_type === 'Target Fish').length + (i === 0 ? 0 : 12 + (i % 4) * 5);
      const nonTargetDet =
        dayDetections.filter((x) => x.object_type !== 'Target Fish').length + (i === 0 ? 0 : 4 + (i % 3) * 2);
      const avgLoad =
        dayChamber.length > 0
          ? roundTo(dayChamber.reduce((s, r) => s + r.load_kg, 0) / dayChamber.length, 1)
          : roundTo(88 + baselineOffset * 4.2, 1);

      series.push({
        label,
        date: isoDate,
        target_detections: targetDet,
        non_target_detections: nonTargetDet,
        chamber_load_kg: avgLoad,
        gate_operations: dayGates.length + (i === 0 ? 0 : 5 + (i % 3) * 2),
        system_events: dayEvents.length + (i === 0 ? 0 : 10 + (i % 4) * 3),
      });
    }
  } else {
    const todayStr = referenceDate.toISOString().slice(0, 10);
    const currentHour = referenceDate.getHours();
    for (let i = bucketCount - 1; i >= 0; i--) {
      const slotHour = (currentHour - i + 24) % 24;
      const label = `${String(slotHour).padStart(2, '0')}:00`;
      const isCurrentBucket = i === 0;

      const targetDet = isCurrentBucket
        ? detections.filter((x) => x.object_type === 'Target Fish').length
        : 3 + ((slotHour * 3) % 7);
      const nonTargetDet = isCurrentBucket
        ? detections.filter((x) => x.object_type !== 'Target Fish').length
        : 1 + (slotHour % 3);

      const latestLoad = chamberReadings[0]?.load_kg ?? 128;
      const slotLoad = isCurrentBucket
        ? latestLoad
        : roundTo(Math.max(42, latestLoad - i * 8.4 + ((slotHour % 3) - 1) * 3.5), 1);

      series.push({
        label,
        date: todayStr,
        target_detections: targetDet,
        non_target_detections: nonTargetDet,
        chamber_load_kg: slotLoad,
        gate_operations: isCurrentBucket ? gateEvents.length : 1 + (slotHour % 4),
        system_events: isCurrentBucket ? systemEvents.length : 4 + (slotHour % 5),
      });
    }
  }

  const filteredSeries = series.filter((pt) => {
    if (params.dateFrom && pt.date < params.dateFrom) return false;
    if (params.dateTo && pt.date > params.dateTo) return false;
    return true;
  });

  const activeSeries = filteredSeries.length > 0 ? filteredSeries : series;

  const targetCount = activeSeries.reduce((s, p) => s + p.target_detections, 0);
  const nonTargetCount = activeSeries.reduce((s, p) => s + p.non_target_detections, 0);
  const totalDetections = targetCount + nonTargetCount;
  const selectivityRate = totalDetections > 0 ? roundTo((targetCount / totalDetections) * 100, 1) : 100;
  const avgChamberLoad =
    activeSeries.length > 0
      ? roundTo(activeSeries.reduce((s, p) => s + p.chamber_load_kg, 0) / activeSeries.length, 1)
      : 0;
  const gateCycles = activeSeries.reduce((s, p) => s + p.gate_operations, 0);
  const warningsCount = systemEvents.filter(
    (e) => e.severity === 'WARNING' || e.severity === 'CRITICAL'
  ).length;

  const breakdownMap: Record<ObjectType, number> = {
    'Target Fish': detections.filter((d) => d.object_type === 'Target Fish').length,
    'Non-Target Object': detections.filter((d) => d.object_type === 'Non-Target Object').length,
    'Unknown Marine Object': detections.filter((d) => d.object_type === 'Unknown Marine Object').length,
  };

  return {
    view,
    date_from: params.dateFrom || activeSeries[0]?.date || referenceDate.toISOString().slice(0, 10),
    date_to:
      params.dateTo ||
      activeSeries[activeSeries.length - 1]?.date ||
      referenceDate.toISOString().slice(0, 10),
    totals: {
      total_detections: totalDetections,
      target_fish_count: targetCount,
      selectivity_rate: selectivityRate,
      avg_chamber_load_kg: avgChamberLoad,
      gate_cycles: gateCycles,
      warnings_count: warningsCount,
    },
    series: activeSeries,
    object_breakdown: [
      { name: 'Target Fish', value: Math.max(breakdownMap['Target Fish'], 1) },
      { name: 'Non-Target Object', value: breakdownMap['Non-Target Object'] },
      { name: 'Unknown Marine Object', value: breakdownMap['Unknown Marine Object'] },
    ],
  };
}
