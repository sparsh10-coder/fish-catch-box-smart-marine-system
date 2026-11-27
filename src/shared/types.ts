export type OperatingMode = 'SMART' | 'MANUAL';

export type GateStatus = 'OPEN' | 'CLOSED' | 'MOVING' | 'STOPPED';

export type ChamberStatus = 'NORMAL' | 'MODERATE' | 'HIGH' | 'CAPACITY WARNING';

export type EventSeverity = 'INFO' | 'SUCCESS' | 'WARNING' | 'CRITICAL';

export type ObjectType = 'Target Fish' | 'Unknown Marine Object' | 'Non-Target Object';

export type DetectionStatus = 'TRACKING' | 'IDENTIFIED' | 'BYPASS_PROTECTED' | 'COLLECTED';

export type DeviceStatus = 'ONLINE' | 'OFFLINE' | 'DEGRADED';

export type DensityLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'DENSE SCHOOL';

export type SimulationSpeed = 'SLOW' | 'NORMAL' | 'FAST';

export type NavigationTab =
  | 'overview'
  | 'live-monitoring'
  | 'ai-detection'
  | 'sonar-analytics'
  | 'chamber-monitoring'
  | 'gate-control'
  | 'device-management'
  | 'analytics'
  | 'event-history'
  | 'settings';

export interface DeviceRecord {
  id: string;
  device_name: string;
  device_type: string;
  status: DeviceStatus;
  health_percentage: number;
  battery_percentage: number | null;
  power_source: string;
  firmware_version: string;
  protocol: string;
  signal_strength: number;
  temperature_c: number;
  last_seen: string;
  created_at: string;
}

export interface DetectionRecord {
  id: string;
  target_id: string;
  object_type: ObjectType;
  species_label: string;
  confidence: number;
  estimated_size_cm: number;
  estimated_distance: number;
  detection_status: DetectionStatus;
  bbox: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
  is_simulated: boolean;
  created_at: string;
}

export interface ChamberReading {
  id: string;
  load_kg: number;
  capacity_kg: number;
  percentage: number;
  status: ChamberStatus;
  is_simulated: boolean;
  created_at: string;
}

export interface GateEvent {
  id: string;
  previous_status: GateStatus;
  new_status: GateStatus;
  operating_mode: OperatingMode;
  action: string;
  created_at: string;
}

export interface SystemEvent {
  id: string;
  event_type: string;
  description: string;
  severity: EventSeverity;
  status: string;
  is_simulated: boolean;
  created_at: string;
}

export interface SonarTargetBlip {
  id: string;
  angleDeg: number;
  distanceM: number;
  strength: number;
  classification: ObjectType;
  sizeCm: number;
}

export interface SonarReading {
  id: string;
  target_count: number;
  estimated_density: DensityLevel;
  target_distance: number;
  detection_intensity: number;
  scan_status: string;
  targets: SonarTargetBlip[];
  is_simulated: boolean;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  severity: EventSeverity;
  read: boolean;
  created_at: string;
}

export interface EnvironmentSensors {
  depth_m: number;
  water_temp_c: number;
  turbidity_ntu: number;
  current_speed_ms: number;
  dissolved_oxygen_mgl: number;
  acoustic_noise_db: number;
  updated_at: string;
}

export interface GateState {
  status: GateStatus;
  operating_mode: OperatingMode;
  aperture_percent: number;
  target_aperture_percent: number;
  last_action: string;
  last_updated: string;
  is_simulated: boolean;
}

export interface SimulationState {
  running: boolean;
  speed: SimulationSpeed;
  interval_ms: number;
  tick_count: number;
  last_tick_at: string | null;
}

export interface SystemSettings {
  demo_mode: boolean;
  simulation_speed: SimulationSpeed;
  auto_update: boolean;
  notify_detections: boolean;
  notify_chamber_warning: boolean;
  notify_device_offline: boolean;
  notify_gate_changes: boolean;
  theme: 'dark' | 'light';
  chamber_capacity_kg: number;
  smart_gate_confidence_threshold: number;
}

export interface DashboardSummary {
  ai_detection_status: 'ACTIVE' | 'STANDBY' | 'PAUSED';
  target_detections_today: number;
  chamber_load_kg: number;
  chamber_capacity_kg: number;
  chamber_percentage: number;
  chamber_status: ChamberStatus;
  gate_status: GateStatus;
  operating_mode: OperatingMode;
  sonar_status: 'SCANNING' | 'STANDBY' | 'OFFLINE';
  online_devices: number;
  total_devices: number;
  system_health: number;
  storage_backend: 'SUPABASE_POSTGRES' | 'LOCAL_DEMO_STORE';
}

export interface DashboardSnapshot {
  summary: DashboardSummary;
  gate: GateState;
  chamber: ChamberReading;
  sonar: SonarReading;
  sensors: EnvironmentSensors;
  devices: DeviceRecord[];
  recent_detections: DetectionRecord[];
  recent_events: SystemEvent[];
  recent_gate_events: GateEvent[];
  chamber_history: ChamberReading[];
  sonar_history: SonarReading[];
  notifications: NotificationItem[];
  simulation: SimulationState;
  settings: SystemSettings;
}

export interface AnalyticsTimePoint {
  label: string;
  date: string;
  target_detections: number;
  non_target_detections: number;
  chamber_load_kg: number;
  gate_operations: number;
  system_events: number;
}

export interface AnalyticsPayload {
  view: 'daily' | 'weekly';
  date_from: string;
  date_to: string;
  totals: {
    total_detections: number;
    target_fish_count: number;
    selectivity_rate: number;
    avg_chamber_load_kg: number;
    gate_cycles: number;
    warnings_count: number;
  };
  series: AnalyticsTimePoint[];
  object_breakdown: Array<{
    name: ObjectType;
    value: number;
  }>;
}
