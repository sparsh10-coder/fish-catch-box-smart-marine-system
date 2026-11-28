import fs from 'node:fs';
import path from 'node:path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  buildAnalyticsPayload,
  calculateChamberPercentage,
  calculateSystemHealth,
  clamp,
  classifyChamberStatus,
  evaluateSmartGateDecision,
  generateSimulatedDetection,
  generateSimulatedSonarReading,
  roundTo,
  simulationSpeedToMs,
} from '../src/shared/simulationLogic.ts';
import type {
  AnalyticsPayload,
  ChamberReading,
  DashboardSnapshot,
  DetectionRecord,
  DeviceRecord,
  EnvironmentSensors,
  EventSeverity,
  GateEvent,
  GateState,
  GateStatus,
  NotificationItem,
  OperatingMode,
  SimulationSpeed,
  SimulationState,
  SonarReading,
  SystemEvent,
  SystemSettings,
} from '../src/shared/types.ts';

interface PersistedData {
  devices: DeviceRecord[];
  detections: DetectionRecord[];
  chamber_readings: ChamberReading[];
  gate_events: GateEvent[];
  system_events: SystemEvent[];
  sonar_readings: SonarReading[];
  notifications: NotificationItem[];
  gate: GateState;
  sensors: EnvironmentSensors;
  settings: SystemSettings;
  simulation: SimulationState;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_FILE = path.resolve(DATA_DIR, 'fish-catch-box-store.json');

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
}

function createInitialData(): PersistedData {
  const now = Date.now();
  const iso = (offsetSec = 0) => new Date(now - offsetSec * 1000).toISOString();

  const devices: DeviceRecord[] = [
    {
      id: 'dev-ai-camera',
      device_name: 'AI Camera',
      device_type: 'Optical Vision Module (Sony IMX477 Underwater)',
      status: 'ONLINE',
      health_percentage: 98.4,
      battery_percentage: null,
      power_source: '24V Marine Bus',
      firmware_version: 'v3.2.0-vision',
      protocol: 'RTSP / Edge Tensor',
      signal_strength: 97,
      temperature_c: 34.2,
      last_seen: iso(3),
      created_at: iso(86400),
    },
    {
      id: 'dev-sonar-sensor',
      device_name: 'Sonar Sensor',
      device_type: '360° Multibeam Acoustic Array (450 kHz)',
      status: 'ONLINE',
      health_percentage: 96.1,
      battery_percentage: 92,
      power_source: '24V Bus + Backup LiFePO4',
      firmware_version: 'v2.8.4-sonar',
      protocol: 'RS-485 / NMEA-2000',
      signal_strength: 95,
      temperature_c: 28.6,
      last_seen: iso(2),
      created_at: iso(86400),
    },
    {
      id: 'dev-load-sensor',
      device_name: 'Load Sensor',
      device_type: 'Subsea Strain-Gauge Load Cell Array (500 kg)',
      status: 'ONLINE',
      health_percentage: 99.0,
      battery_percentage: 94,
      power_source: '12V Isolated Rail',
      firmware_version: 'v1.9.2-hx711',
      protocol: 'I2C / CANopen',
      signal_strength: 99,
      temperature_c: 24.8,
      last_seen: iso(4),
      created_at: iso(86400),
    },
    {
      id: 'dev-gate-controller',
      device_name: 'Gate Controller',
      device_type: 'Brushless Linear Actuator Controller (Demo Sim)',
      status: 'ONLINE',
      health_percentage: 95.5,
      battery_percentage: 89,
      power_source: '24V High-Current Rail',
      firmware_version: 'v2.3.1-pwm',
      protocol: 'CAN Bus / ESP32 Bridge',
      signal_strength: 96,
      temperature_c: 31.4,
      last_seen: iso(5),
      created_at: iso(86400),
    },
    {
      id: 'dev-comm-module',
      device_name: 'Communication Module',
      device_type: 'Surface Buoy LoRaWAN / LTE-M Acoustic Relay',
      status: 'ONLINE',
      health_percentage: 93.8,
      battery_percentage: 86,
      power_source: 'Solar + 48Ah Marine Battery',
      firmware_version: 'v4.1.0-telemetry',
      protocol: 'MQTT over TLS',
      signal_strength: 91,
      temperature_c: 36.1,
      last_seen: iso(1),
      created_at: iso(86400),
    },
    {
      id: 'dev-main-controller',
      device_name: 'Main Controller',
      device_type: 'ESP32-S3 + Jetson Edge Marine Hub',
      status: 'ONLINE',
      health_percentage: 97.9,
      battery_percentage: 95,
      power_source: '24V Primary UPS',
      firmware_version: 'v4.0.2-avishkaar',
      protocol: 'REST / WebSocket / ESP-NOW',
      signal_strength: 98,
      temperature_c: 41.5,
      last_seen: iso(1),
      created_at: iso(86400),
    },
  ];

  const detections: DetectionRecord[] = [
    {
      id: 'det-seed-1',
      target_id: 'TGT-4821',
      object_type: 'Target Fish',
      species_label: 'Indian Mackerel (Demo)',
      confidence: 94.8,
      estimated_size_cm: 32.4,
      estimated_distance: 2.85,
      detection_status: 'IDENTIFIED',
      bbox: { x: 24, y: 34, w: 18, h: 13 },
      is_simulated: true,
      created_at: iso(42),
    },
    {
      id: 'det-seed-2',
      target_id: 'TGT-4790',
      object_type: 'Target Fish',
      species_label: 'Silver Pomfret (Demo)',
      confidence: 91.2,
      estimated_size_cm: 28.1,
      estimated_distance: 3.9,
      detection_status: 'TRACKING',
      bbox: { x: 58, y: 46, w: 17, h: 12 },
      is_simulated: true,
      created_at: iso(135),
    },
    {
      id: 'det-seed-3',
      target_id: 'TGT-4744',
      object_type: 'Non-Target Object',
      species_label: 'Juvenile Reef Turtle (Protected)',
      confidence: 96.4,
      estimated_size_cm: 49.5,
      estimated_distance: 4.4,
      detection_status: 'BYPASS_PROTECTED',
      bbox: { x: 42, y: 58, w: 20, h: 14 },
      is_simulated: true,
      created_at: iso(310),
    },
    {
      id: 'det-seed-4',
      target_id: 'TGT-4702',
      object_type: 'Unknown Marine Object',
      species_label: 'Unclassified Pelagic Silhouette',
      confidence: 68.5,
      estimated_size_cm: 38.0,
      estimated_distance: 6.2,
      detection_status: 'TRACKING',
      bbox: { x: 68, y: 26, w: 15, h: 11 },
      is_simulated: true,
      created_at: iso(540),
    },
    {
      id: 'det-seed-5',
      target_id: 'TGT-4658',
      object_type: 'Target Fish',
      species_label: 'Coastal Snapper (Demo)',
      confidence: 92.7,
      estimated_size_cm: 35.8,
      estimated_distance: 2.3,
      detection_status: 'COLLECTED',
      bbox: { x: 32, y: 42, w: 18, h: 13 },
      is_simulated: true,
      created_at: iso(820),
    },
  ];

  const chamber_readings: ChamberReading[] = [
    {
      id: 'chm-seed-1',
      load_kg: 128.0,
      capacity_kg: 500,
      percentage: 25.6,
      status: 'NORMAL',
      is_simulated: true,
      created_at: iso(18),
    },
    {
      id: 'chm-seed-2',
      load_kg: 122.4,
      capacity_kg: 500,
      percentage: 24.5,
      status: 'NORMAL',
      is_simulated: true,
      created_at: iso(320),
    },
    {
      id: 'chm-seed-3',
      load_kg: 114.8,
      capacity_kg: 500,
      percentage: 23.0,
      status: 'NORMAL',
      is_simulated: true,
      created_at: iso(740),
    },
    {
      id: 'chm-seed-4',
      load_kg: 106.2,
      capacity_kg: 500,
      percentage: 21.2,
      status: 'NORMAL',
      is_simulated: true,
      created_at: iso(1200),
    },
    {
      id: 'chm-seed-5',
      load_kg: 98.5,
      capacity_kg: 500,
      percentage: 19.7,
      status: 'NORMAL',
      is_simulated: true,
      created_at: iso(1800),
    },
  ];

  const initialSonar = generateSimulatedSonarReading(
    (() => {
      let idx = 0;
      const seq = [0.45, 0.12, 0.25, 0.72, 0.2, 0.55, 0.34, 0.42, 0.81, 0.15, 0.63, 0.67, 0.51, 0.88, 0.28, 0.38, 0.79, 0.62, 0.74, 0.91, 0.18, 0.49, 0.33, 0.84, 0.41, 0.58, 0.21, 0.69, 0.77, 0.14];
      return () => {
        const val = seq[idx % seq.length];
        idx += 1;
        return val;
      };
    })(),
    iso(20)
  );
  initialSonar.id = 'snr-seed-1';

  const prevSonar = generateSimulatedSonarReading(
    (() => {
      let idx = 0;
      const seq = [0.3, 0.22, 0.44, 0.68, 0.18, 0.52, 0.75, 0.31, 0.85, 0.4, 0.61, 0.15, 0.92, 0.54, 0.27, 0.71, 0.39, 0.66];
      return () => {
        const val = seq[idx % seq.length];
        idx += 1;
        return val;
      };
    })(),
    iso(260)
  );
  prevSonar.id = 'snr-seed-2';

  const gate_events: GateEvent[] = [
    {
      id: 'gt-seed-1',
      previous_status: 'OPEN',
      new_status: 'CLOSED',
      operating_mode: 'SMART',
      action: 'Auto-closed after protected non-target bypass (TGT-4744)',
      created_at: iso(295),
    },
    {
      id: 'gt-seed-2',
      previous_status: 'CLOSED',
      new_status: 'OPEN',
      operating_mode: 'SMART',
      action: 'Opened for confirmed Target Fish school (TGT-4658)',
      created_at: iso(815),
    },
  ];

  const system_events: SystemEvent[] = [
    {
      id: 'evt-seed-1',
      event_type: 'Target Identified',
      description: 'Target Fish TGT-4821 (Indian Mackerel Demo) locked at 2.85m with 94.8% confidence',
      severity: 'SUCCESS',
      status: 'CONFIRMED',
      is_simulated: true,
      created_at: iso(42),
    },
    {
      id: 'evt-seed-2',
      event_type: 'Chamber Load Updated',
      description: 'Chamber load stabilized at 128.0 kg / 500 kg (25.6% — NORMAL)',
      severity: 'INFO',
      status: 'RECORDED',
      is_simulated: true,
      created_at: iso(90),
    },
    {
      id: 'evt-seed-3',
      event_type: 'Gate Status Changed',
      description: 'Smart Mode closed intake hatch during protected marine fauna bypass (TGT-4744)',
      severity: 'WARNING',
      status: 'COMPLETED',
      is_simulated: true,
      created_at: iso(295),
    },
    {
      id: 'evt-seed-4',
      event_type: 'Sensor Connected',
      description: 'All 6 subsea hardware telemetry nodes synchronized via Main Controller hub',
      severity: 'SUCCESS',
      status: 'ONLINE',
      is_simulated: true,
      created_at: iso(640),
    },
    {
      id: 'evt-seed-5',
      event_type: 'System Initialized',
      description: 'Fish Catch Box Smart Marine Monitoring & Selective Collection System initialized in Demo Mode',
      severity: 'INFO',
      status: 'READY',
      is_simulated: true,
      created_at: iso(900),
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: 'ntf-seed-1',
      title: 'Target Fish Identified',
      message: 'TGT-4821 (Indian Mackerel Demo) detected at 2.85m with 94.8% confidence.',
      severity: 'SUCCESS',
      read: false,
      created_at: iso(42),
    },
    {
      id: 'ntf-seed-2',
      title: 'Protected Fauna Bypass',
      message: 'Gate closed automatically for Non-Target Object TGT-4744.',
      severity: 'WARNING',
      read: false,
      created_at: iso(295),
    },
    {
      id: 'ntf-seed-3',
      title: 'System Ready (Demo Mode)',
      message: 'Simulated sensor telemetry engine active and ready for hackathon demonstration.',
      severity: 'INFO',
      read: true,
      created_at: iso(900),
    },
  ];

  const gate: GateState = {
    status: 'CLOSED',
    operating_mode: 'SMART',
    aperture_percent: 0,
    target_aperture_percent: 0,
    last_action: 'Ready in Smart Mode (Demo Simulation)',
    last_updated: iso(18),
    is_simulated: true,
  };

  const sensors: EnvironmentSensors = {
    depth_m: 14.6,
    water_temp_c: 22.4,
    turbidity_ntu: 3.1,
    current_speed_ms: 0.64,
    dissolved_oxygen_mgl: 7.4,
    acoustic_noise_db: 46.2,
    updated_at: iso(5),
  };

  const settings: SystemSettings = {
    demo_mode: true,
    simulation_speed: 'NORMAL',
    auto_update: true,
    notify_detections: true,
    notify_chamber_warning: true,
    notify_device_offline: true,
    notify_gate_changes: true,
    theme: 'dark',
    chamber_capacity_kg: 500,
    smart_gate_confidence_threshold: 86,
  };

  const simulation: SimulationState = {
    running: true,
    speed: 'NORMAL',
    interval_ms: simulationSpeedToMs('NORMAL'),
    tick_count: 0,
    last_tick_at: iso(5),
  };

  return {
    devices,
    detections,
    chamber_readings,
    gate_events,
    system_events,
    sonar_readings: [initialSonar, prevSonar],
    notifications,
    gate,
    sensors,
    settings,
    simulation,
  };
}

export class FishCatchBoxStore {
  private data: PersistedData;
  private supabase: SupabaseClient | null = null;
  private simTimer: NodeJS.Timeout | null = null;
  private gateTimer: NodeJS.Timeout | null = null;

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL?.trim();
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

    if (supabaseUrl && supabaseKey) {
      this.supabase = createClient(supabaseUrl, supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
    }

    this.data = this.loadLocalStore() ?? createInitialData();
    this.saveLocalStore();
    this.scheduleSimulationTimer();
  }

  public getStorageBackend(): 'SUPABASE_POSTGRES' | 'LOCAL_DEMO_STORE' {
    return this.supabase ? 'SUPABASE_POSTGRES' : 'LOCAL_DEMO_STORE';
  }

  private loadLocalStore(): PersistedData | null {
    try {
      if (!fs.existsSync(STORE_FILE)) return null;
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedData>;
      const defaults = createInitialData();
      if (!parsed.devices || !parsed.chamber_readings || !parsed.gate) {
        return null;
      }
      return {
        ...defaults,
        ...parsed,
        settings: { ...defaults.settings, ...(parsed.settings ?? {}) },
        simulation: { ...defaults.simulation, ...(parsed.simulation ?? {}) },
      };
    } catch {
      return null;
    }
  }

  private saveLocalStore(): void {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(STORE_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch {
      // Non-fatal in read-only sandboxes
    }
  }

  private async syncTableToSupabase(table: string, row: Record<string, unknown>): Promise<void> {
    if (!this.supabase) return;
    try {
      const { error } = await this.supabase.from(table).insert(row);
      if (error) {
        console.error(`[SUPABASE] Failed to write ${table}: ${error.message}`);
      }
    } catch (error) {
      console.error(
        `[SUPABASE] Failed to write ${table}: ${error instanceof Error ? error.message : 'Unknown database error'}`
      );
    }
  }

  private scheduleSimulationTimer(): void {
    if (this.simTimer) {
      clearInterval(this.simTimer);
      this.simTimer = null;
    }
    if (!this.data.simulation.running) return;

    const intervalMs = simulationSpeedToMs(this.data.settings.simulation_speed);
    this.data.simulation.interval_ms = intervalMs;

    this.simTimer = setInterval(() => {
      if (this.data.simulation.running && this.data.settings.demo_mode) {
        this.runSimulationTick();
      }
    }, intervalMs);
  }

  private pushEvent(
    event_type: string,
    description: string,
    severity: EventSeverity = 'INFO',
    status = 'RECORDED'
  ): SystemEvent {
    const evt: SystemEvent = {
      id: makeId('evt'),
      event_type,
      description,
      severity,
      status,
      is_simulated: this.data.settings.demo_mode,
      created_at: new Date().toISOString(),
    };
    this.data.system_events = [evt, ...this.data.system_events].slice(0, 120);
    void this.syncTableToSupabase('system_events', {
      event_type: evt.event_type,
      description: evt.description,
      severity: evt.severity,
      status: evt.status,
      is_simulated: evt.is_simulated,
    });
    return evt;
  }

  private pushNotification(title: string, message: string, severity: EventSeverity = 'INFO'): void {
    const item: NotificationItem = {
      id: makeId('ntf'),
      title,
      message,
      severity,
      read: false,
      created_at: new Date().toISOString(),
    };
    this.data.notifications = [item, ...this.data.notifications].slice(0, 40);
  }

  public getDashboardSnapshot(): DashboardSnapshot {
    const latestChamber = this.data.chamber_readings[0] ?? {
      id: 'chm-fallback',
      load_kg: 128,
      capacity_kg: this.data.settings.chamber_capacity_kg,
      percentage: 25.6,
      status: 'NORMAL' as const,
      is_simulated: true,
      created_at: new Date().toISOString(),
    };

    const latestSonar = this.data.sonar_readings[0] ?? generateSimulatedSonarReading();
    const onlineDevices = this.data.devices.filter((d) => d.status === 'ONLINE').length;
    const cameraOnline = this.data.devices.find((d) => d.id === 'dev-ai-camera')?.status === 'ONLINE';
    const sonarOnline = this.data.devices.find((d) => d.id === 'dev-sonar-sensor')?.status === 'ONLINE';

    const todayStr = new Date().toISOString().slice(0, 10);
    const targetDetectionsToday = this.data.detections.filter(
      (d) => d.object_type === 'Target Fish' && d.created_at.slice(0, 10) === todayStr
    ).length;

    return {
      summary: {
        ai_detection_status: !cameraOnline
          ? 'STANDBY'
          : this.data.simulation.running
            ? 'ACTIVE'
            : 'PAUSED',
        target_detections_today: Math.max(targetDetectionsToday, this.data.detections.filter((d) => d.object_type === 'Target Fish').length),
        chamber_load_kg: latestChamber.load_kg,
        chamber_capacity_kg: latestChamber.capacity_kg,
        chamber_percentage: latestChamber.percentage,
        chamber_status: latestChamber.status,
        gate_status: this.data.gate.status,
        operating_mode: this.data.gate.operating_mode,
        sonar_status: !sonarOnline
          ? 'OFFLINE'
          : this.data.simulation.running
            ? 'SCANNING'
            : 'STANDBY',
        online_devices: onlineDevices,
        total_devices: this.data.devices.length,
        system_health: calculateSystemHealth(this.data.devices),
        storage_backend: this.getStorageBackend(),
      },
      gate: this.data.gate,
      chamber: latestChamber,
      sonar: latestSonar,
      sensors: this.data.sensors,
      devices: this.data.devices,
      recent_detections: this.data.detections.slice(0, 25),
      recent_events: this.data.system_events.slice(0, 50),
      recent_gate_events: this.data.gate_events.slice(0, 25),
      chamber_history: this.data.chamber_readings.slice(0, 20),
      sonar_history: this.data.sonar_readings.slice(0, 15),
      notifications: this.data.notifications.slice(0, 25),
      simulation: this.data.simulation,
      settings: this.data.settings,
    };
  }

  public getSensors(): EnvironmentSensors {
    return this.data.sensors;
  }

  public getDetections(limit = 30): DetectionRecord[] {
    return this.data.detections.slice(0, clamp(limit, 1, 100));
  }

  public getSonar(): { latest: SonarReading; history: SonarReading[] } {
    return {
      latest: this.data.sonar_readings[0],
      history: this.data.sonar_readings.slice(0, 20),
    };
  }

  public getChamber(): { current: ChamberReading; history: ChamberReading[] } {
    return {
      current: this.data.chamber_readings[0],
      history: this.data.chamber_readings.slice(0, 25),
    };
  }

  public getGate(): { state: GateState; history: GateEvent[] } {
    return {
      state: this.data.gate,
      history: this.data.gate_events.slice(0, 30),
    };
  }

  public getDevices(): DeviceRecord[] {
    return this.data.devices;
  }

  public getEvents(filters?: {
    type?: string;
    severity?: string;
    date?: string;
  }): SystemEvent[] {
    return this.data.system_events.filter((evt) => {
      if (filters?.type && filters.type !== 'ALL' && evt.event_type !== filters.type) {
        return false;
      }
      if (filters?.severity && filters.severity !== 'ALL' && evt.severity !== filters.severity) {
        return false;
      }
      if (filters?.date && !evt.created_at.startsWith(filters.date)) {
        return false;
      }
      return true;
    });
  }

  public addManualEvent(input: {
    event_type: string;
    description: string;
    severity?: EventSeverity;
  }): SystemEvent {
    const evt = this.pushEvent(
      input.event_type.slice(0, 60),
      input.description.slice(0, 300),
      input.severity ?? 'INFO',
      'LOGGED'
    );
    this.saveLocalStore();
    return evt;
  }

  public clearEvents(): SystemEvent {
    this.data.system_events = [];
    const clearedEvt = this.pushEvent(
      'System Initialized',
      'Demo event history cleared by operator',
      'INFO',
      'CLEARED'
    );
    this.saveLocalStore();
    return clearedEvt;
  }

  public simulateDetection(triggeredBy: 'OPERATOR' | 'SIMULATION' = 'OPERATOR'): DetectionRecord {
    const det = generateSimulatedDetection();
    this.data.detections = [det, ...this.data.detections].slice(0, 80);

    void this.syncTableToSupabase('detections', {
      target_id: det.target_id,
      object_type: det.object_type,
      species_label: det.species_label,
      confidence: det.confidence,
      estimated_size_cm: det.estimated_size_cm,
      estimated_distance: det.estimated_distance,
      detection_status: det.detection_status,
      bbox_x: det.bbox.x,
      bbox_y: det.bbox.y,
      bbox_w: det.bbox.w,
      bbox_h: det.bbox.h,
      is_simulated: true,
    });

    const severity: EventSeverity =
      det.object_type === 'Target Fish'
        ? 'SUCCESS'
        : det.object_type === 'Non-Target Object'
          ? 'WARNING'
          : 'INFO';

    this.pushEvent(
      det.object_type === 'Target Fish' ? 'Target Identified' : 'Detection Event Generated',
      `${det.object_type} ${det.target_id} (${det.species_label}) at ${det.estimated_distance}m — ${det.confidence}% confidence [DEMO DATA]`,
      severity,
      det.detection_status
    );

    if (this.data.settings.notify_detections && (triggeredBy === 'OPERATOR' || det.object_type !== 'Unknown Marine Object')) {
      this.pushNotification(
        `${det.object_type} Detected`,
        `${det.target_id}: ${det.species_label} at ${det.estimated_distance}m (${det.confidence}% confidence).`,
        severity
      );
    }

    // Evaluate Smart Mode gate automation if SMART mode is enabled
    if (this.data.gate.operating_mode === 'SMART') {
      const currentChamber = this.data.chamber_readings[0];
      const decision = evaluateSmartGateDecision({
        mode: this.data.gate.operating_mode,
        currentGateStatus: this.data.gate.status,
        chamberPercentage: currentChamber?.percentage ?? 0,
        latestDetection: det,
        confidenceThreshold: this.data.settings.smart_gate_confidence_threshold,
      });
      if (decision.shouldAct) {
        if (decision.nextStatus === 'OPEN') {
          this.commandGate('OPEN', decision.reason, true);
        } else if (decision.nextStatus === 'CLOSED') {
          this.commandGate('CLOSED', decision.reason, true);
        }
      }
    }

    // If gate is OPEN and a high-confidence Target Fish enters, increment chamber load subtly
    if (this.data.gate.status === 'OPEN' && det.object_type === 'Target Fish') {
      const deltaKg = roundTo(2.4 + Math.random() * 4.8, 1);
      this.adjustChamberLoad(deltaKg, `Collected ${det.target_id} (${det.species_label}) via open intake gate`);
    }

    this.saveLocalStore();
    return det;
  }

  public runSonarScan(triggeredBy: 'OPERATOR' | 'SIMULATION' = 'OPERATOR'): SonarReading {
    const reading = generateSimulatedSonarReading();
    this.data.sonar_readings = [reading, ...this.data.sonar_readings].slice(0, 40);

    void this.syncTableToSupabase('sonar_readings', {
      target_count: reading.target_count,
      estimated_density: reading.estimated_density,
      target_distance: reading.target_distance,
      detection_intensity: reading.detection_intensity,
      scan_status: reading.scan_status,
      is_simulated: true,
    });

    if (triggeredBy === 'OPERATOR' || reading.target_count >= 7) {
      this.pushEvent(
        'Sonar Scan Completed',
        `360° acoustic sweep detected ${reading.target_count} targets (nearest ${reading.target_distance}m, density: ${reading.estimated_density}) [DEMO]`,
        reading.target_count >= 8 ? 'WARNING' : 'INFO',
        reading.scan_status
      );
    }

    this.saveLocalStore();
    return reading;
  }

  public adjustChamberLoad(deltaKg: number, reason?: string): ChamberReading {
    const current = this.data.chamber_readings[0];
    const capacity = this.data.settings.chamber_capacity_kg || 500;
    const prevLoad = current?.load_kg ?? 128;
    const prevStatus = current?.status ?? 'NORMAL';
    const nextLoad = roundTo(clamp(prevLoad + deltaKg, 0, capacity), 1);
    const percentage = calculateChamberPercentage(nextLoad, capacity);
    const status = classifyChamberStatus(percentage);

    const reading: ChamberReading = {
      id: makeId('chm'),
      load_kg: nextLoad,
      capacity_kg: capacity,
      percentage,
      status,
      is_simulated: true,
      created_at: new Date().toISOString(),
    };

    this.data.chamber_readings = [reading, ...this.data.chamber_readings].slice(0, 60);

    void this.syncTableToSupabase('chamber_readings', {
      load_kg: reading.load_kg,
      capacity_kg: reading.capacity_kg,
      percentage: reading.percentage,
      status: reading.status,
      is_simulated: true,
    });

    const severity: EventSeverity =
      status === 'CAPACITY WARNING' ? 'CRITICAL' : status === 'HIGH' ? 'WARNING' : 'INFO';

    this.pushEvent(
      'Chamber Load Updated',
      reason
        ? `${reason} — Load now ${nextLoad} kg (${percentage}% — ${status})`
        : `Simulated chamber load updated to ${nextLoad} kg / ${capacity} kg (${percentage}% — ${status})`,
      severity,
      status
    );

    if (status === 'CAPACITY WARNING' && prevStatus !== 'CAPACITY WARNING' && this.data.settings.notify_chamber_warning) {
      this.pushNotification(
        'Chamber Capacity Warning',
        `Chamber load reached ${nextLoad} kg (${percentage}%). Intake gate recommended closed.`,
        'CRITICAL'
      );
      if (this.data.gate.operating_mode === 'SMART' && this.data.gate.status !== 'CLOSED') {
        this.commandGate('CLOSED', 'Auto-closing gate due to Chamber Capacity Warning', true);
      }
    }

    this.saveLocalStore();
    return reading;
  }

  public commandGate(
    action: 'OPEN' | 'CLOSED' | 'STOP',
    customReason?: string,
    fromSmartEngine = false
  ): GateState {
    if (this.gateTimer) {
      clearTimeout(this.gateTimer);
      this.gateTimer = null;
    }

    const nowIso = new Date().toISOString();
    const prevStatus = this.data.gate.status;
    const mode = this.data.gate.operating_mode;

    if (action === 'STOP') {
      const nextAperture =
        this.data.gate.status === 'MOVING'
          ? Math.round((this.data.gate.aperture_percent + this.data.gate.target_aperture_percent) / 2)
          : this.data.gate.aperture_percent;

      this.data.gate = {
        ...this.data.gate,
        status: 'STOPPED',
        aperture_percent: nextAperture,
        target_aperture_percent: nextAperture,
        last_action: customReason ?? 'Emergency software stop triggered (Demo Simulation)',
        last_updated: nowIso,
      };

      const gateEvent: GateEvent = {
        id: makeId('gt'),
        previous_status: prevStatus,
        new_status: 'STOPPED',
        operating_mode: mode,
        action: this.data.gate.last_action,
        created_at: nowIso,
      };
      this.data.gate_events = [gateEvent, ...this.data.gate_events].slice(0, 60);
      void this.syncTableToSupabase('gate_events', {
        previous_status: gateEvent.previous_status,
        new_status: gateEvent.new_status,
        operating_mode: gateEvent.operating_mode,
        action: gateEvent.action,
      });

      this.pushEvent('Warning Generated', this.data.gate.last_action, 'CRITICAL', 'STOPPED');
      if (this.data.settings.notify_gate_changes) {
        this.pushNotification('Gate Emergency Stop', this.data.gate.last_action, 'CRITICAL');
      }
      this.saveLocalStore();
      return this.data.gate;
    }

    const targetStatus: GateStatus = action;
    const targetAperture = targetStatus === 'OPEN' ? 100 : 0;
    const actionLabel =
      customReason ??
      `${fromSmartEngine ? 'Smart Mode' : 'Operator'} commanded gate ${targetStatus} (Demo Simulation)`;

    // Enter smooth MOVING phase briefly, then settle to OPEN/CLOSED
    this.data.gate = {
      ...this.data.gate,
      status: 'MOVING',
      aperture_percent: targetStatus === 'OPEN' ? Math.max(this.data.gate.aperture_percent, 48) : Math.min(this.data.gate.aperture_percent, 52),
      target_aperture_percent: targetAperture,
      last_action: actionLabel,
      last_updated: nowIso,
    };

    const gateEvent: GateEvent = {
      id: makeId('gt'),
      previous_status: prevStatus,
      new_status: targetStatus,
      operating_mode: mode,
      action: actionLabel,
      created_at: nowIso,
    };
    this.data.gate_events = [gateEvent, ...this.data.gate_events].slice(0, 60);
    void this.syncTableToSupabase('gate_events', {
      previous_status: gateEvent.previous_status,
      new_status: gateEvent.new_status,
      operating_mode: gateEvent.operating_mode,
      action: gateEvent.action,
    });

    this.pushEvent(
      targetStatus === 'OPEN' ? 'Gate Opened' : 'Gate Closed',
      actionLabel,
      targetStatus === 'OPEN' ? 'SUCCESS' : 'INFO',
      targetStatus
    );

    if (this.data.settings.notify_gate_changes) {
      this.pushNotification(
        `Gate ${targetStatus === 'OPEN' ? 'Opened' : 'Closed'} (Demo)`,
        actionLabel,
        'INFO'
      );
    }

    this.saveLocalStore();

    this.gateTimer = setTimeout(() => {
      if (this.data.gate.status === 'MOVING') {
        this.data.gate = {
          ...this.data.gate,
          status: targetStatus,
          aperture_percent: targetAperture,
          target_aperture_percent: targetAperture,
          last_updated: new Date().toISOString(),
        };
        this.saveLocalStore();
      }
      this.gateTimer = null;
    }, 850);

    return this.data.gate;
  }

  public setOperatingMode(mode: OperatingMode): GateState {
    if (this.data.gate.operating_mode === mode) {
      return this.data.gate;
    }
    this.data.gate = {
      ...this.data.gate,
      operating_mode: mode,
      last_action: `Switched operating mode to ${mode} MODE (Demo Simulation)`,
      last_updated: new Date().toISOString(),
    };
    this.pushEvent(
      'Mode Changed',
      `System switched to ${mode === 'SMART' ? 'Smart Mode (automated selective logic)' : 'Manual Mode (operator gate control)'}`,
      'INFO',
      mode
    );
    this.saveLocalStore();
    return this.data.gate;
  }

  public refreshDevices(): DeviceRecord[] {
    const nowIso = new Date().toISOString();
    this.data.devices = this.data.devices.map((dev) => {
      if (dev.status === 'OFFLINE') {
        return dev;
      }
      const nextHealth = roundTo(clamp(dev.health_percentage + (Math.random() - 0.45) * 1.4, 88, 99.8), 1);
      const nextBattery =
        dev.battery_percentage !== null
          ? roundTo(clamp(dev.battery_percentage + (Math.random() - 0.5) * 1.0, 72, 100), 1)
          : null;
      return {
        ...dev,
        health_percentage: nextHealth,
        battery_percentage: nextBattery,
        signal_strength: Math.round(clamp(dev.signal_strength + (Math.random() - 0.5) * 3, 82, 100)),
        temperature_c: roundTo(clamp(dev.temperature_c + (Math.random() - 0.5) * 0.8, 22, 46), 1),
        last_seen: nowIso,
      };
    });

    this.pushEvent(
      'Device Status Changed',
      `Hardware diagnostics refreshed across ${this.data.devices.length} subsea telemetry nodes`,
      'SUCCESS',
      'SYNCED'
    );
    this.saveLocalStore();
    return this.data.devices;
  }

  public toggleDeviceOnline(deviceId: string): DeviceRecord | null {
    const idx = this.data.devices.findIndex((d) => d.id === deviceId);
    if (idx === -1) return null;

    const current = this.data.devices[idx];
    const nextStatus = current.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE';
    const updated: DeviceRecord = {
      ...current,
      status: nextStatus,
      signal_strength: nextStatus === 'ONLINE' ? 94 : 0,
      last_seen: new Date().toISOString(),
    };
    this.data.devices[idx] = updated;

    this.pushEvent(
      nextStatus === 'ONLINE' ? 'Sensor Connected' : 'Device Status Changed',
      `${updated.device_name} transitioned to ${nextStatus} (Demo Simulation)`,
      nextStatus === 'ONLINE' ? 'SUCCESS' : 'CRITICAL',
      nextStatus
    );

    if (nextStatus === 'OFFLINE' && this.data.settings.notify_device_offline) {
      this.pushNotification(
        `${updated.device_name} Offline`,
        `Lost heartbeat from ${updated.device_name}. Inspect device diagnostics.`,
        'CRITICAL'
      );
    }

    this.saveLocalStore();
    return updated;
  }

  public controlSimulation(action: 'START' | 'PAUSE' | 'RESET' | 'TICK'): SimulationState {
    if (action === 'RESET') {
      this.resetDemoData();
      return this.data.simulation;
    }

    if (action === 'START') {
      this.data.simulation.running = true;
      this.scheduleSimulationTimer();
      this.pushEvent('System Initialized', 'Live sensor simulation engine started', 'SUCCESS', 'RUNNING');
    } else if (action === 'PAUSE') {
      this.data.simulation.running = false;
      this.scheduleSimulationTimer();
      this.pushEvent('Mode Changed', 'Live sensor simulation engine paused by operator', 'WARNING', 'PAUSED');
    } else if (action === 'TICK') {
      this.runSimulationTick();
    }

    this.saveLocalStore();
    return this.data.simulation;
  }

  public runSimulationTick(): void {
    const nowIso = new Date().toISOString();
    this.data.simulation.tick_count += 1;
    this.data.simulation.last_tick_at = nowIso;

    // 1. Subtle realistic environmental sensor drift
    this.data.sensors = {
      depth_m: roundTo(clamp(this.data.sensors.depth_m + (Math.random() - 0.5) * 0.25, 11.5, 19.5), 2),
      water_temp_c: roundTo(clamp(this.data.sensors.water_temp_c + (Math.random() - 0.5) * 0.12, 19.8, 25.4), 1),
      turbidity_ntu: roundTo(clamp(this.data.sensors.turbidity_ntu + (Math.random() - 0.5) * 0.2, 1.4, 6.8), 2),
      current_speed_ms: roundTo(clamp(this.data.sensors.current_speed_ms + (Math.random() - 0.5) * 0.08, 0.2, 1.6), 2),
      dissolved_oxygen_mgl: roundTo(clamp(this.data.sensors.dissolved_oxygen_mgl + (Math.random() - 0.5) * 0.06, 6.2, 8.8), 2),
      acoustic_noise_db: roundTo(clamp(this.data.sensors.acoustic_noise_db + (Math.random() - 0.5) * 1.1, 38, 62), 1),
      updated_at: nowIso,
    };

    // 2. Refresh online device heartbeats gently
    this.data.devices = this.data.devices.map((dev) => {
      if (dev.status === 'OFFLINE') return dev;
      return {
        ...dev,
        health_percentage: roundTo(clamp(dev.health_percentage + (Math.random() - 0.48) * 0.3, 91, 99.6), 1),
        last_seen: nowIso,
      };
    });

    // 3. Stagger sonar & detection ticks so updates feel organic, never chaotic
    const tick = this.data.simulation.tick_count;
    if (tick % 2 === 0) {
      const sonarOnline = this.data.devices.find((d) => d.id === 'dev-sonar-sensor')?.status === 'ONLINE';
      if (sonarOnline) {
        this.runSonarScan('SIMULATION');
      }
    }

    if (tick % 3 === 0) {
      const cameraOnline = this.data.devices.find((d) => d.id === 'dev-ai-camera')?.status === 'ONLINE';
      if (cameraOnline) {
        this.simulateDetection('SIMULATION');
      }
    }

    // 4. Gentle chamber load sway if gate is open
    if (this.data.gate.status === 'OPEN' && tick % 2 === 1) {
      const current = this.data.chamber_readings[0];
      if (current && current.percentage < 92) {
        this.adjustChamberLoad(roundTo(1.2 + Math.random() * 2.1, 1));
      }
    }

    this.saveLocalStore();
  }

  public getNotifications(): NotificationItem[] {
    return this.data.notifications;
  }

  public markNotificationsRead(id?: string): NotificationItem[] {
    this.data.notifications = this.data.notifications.map((n) =>
      !id || n.id === id ? { ...n, read: true } : n
    );
    this.saveLocalStore();
    return this.data.notifications;
  }

  public getSettings(): SystemSettings {
    return this.data.settings;
  }

  public updateSettings(partial: Partial<SystemSettings>): SystemSettings {
    const prevSpeed = this.data.settings.simulation_speed;
    const prevCapacity = this.data.settings.chamber_capacity_kg;

    const next: SystemSettings = {
      ...this.data.settings,
      ...partial,
      chamber_capacity_kg: clamp(Number(partial.chamber_capacity_kg ?? this.data.settings.chamber_capacity_kg) || 500, 100, 2000),
      smart_gate_confidence_threshold: clamp(
        Number(partial.smart_gate_confidence_threshold ?? this.data.settings.smart_gate_confidence_threshold) || 86,
        60,
        98
      ),
    };

    this.data.settings = next;
    this.data.simulation.speed = next.simulation_speed;
    this.data.simulation.interval_ms = simulationSpeedToMs(next.simulation_speed);

    if (prevSpeed !== next.simulation_speed) {
      this.scheduleSimulationTimer();
    }

    if (prevCapacity !== next.chamber_capacity_kg && this.data.chamber_readings[0]) {
      const latest = this.data.chamber_readings[0];
      const pct = calculateChamberPercentage(latest.load_kg, next.chamber_capacity_kg);
      this.data.chamber_readings[0] = {
        ...latest,
        capacity_kg: next.chamber_capacity_kg,
        percentage: pct,
        status: classifyChamberStatus(pct),
      };
    }

    this.pushEvent('System Configuration Updated', 'System preferences and simulation parameters saved', 'INFO', 'SAVED');
    this.saveLocalStore();
    return this.data.settings;
  }

  public resetDemoData(): DashboardSnapshot {
    if (this.gateTimer) {
      clearTimeout(this.gateTimer);
      this.gateTimer = null;
    }
    const preservedTheme = this.data.settings.theme;
    this.data = createInitialData();
    this.data.settings.theme = preservedTheme;
    this.scheduleSimulationTimer();
    this.saveLocalStore();
    return this.getDashboardSnapshot();
  }

  public getAnalytics(params: {
    view?: 'daily' | 'weekly';
    dateFrom?: string;
    dateTo?: string;
  }): AnalyticsPayload {
    return buildAnalyticsPayload({
      view: params.view === 'weekly' ? 'weekly' : 'daily',
      dateFrom: params.dateFrom,
      dateTo: params.dateTo,
      detections: this.data.detections,
      chamberReadings: this.data.chamber_readings,
      gateEvents: this.data.gate_events,
      systemEvents: this.data.system_events,
    });
  }
}

export const store = new FishCatchBoxStore();
