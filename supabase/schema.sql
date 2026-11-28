create extension if not exists "pgcrypto";

create table if not exists public.devices (
  id text primary key,
  device_name text not null,
  device_type text not null,
  status text not null check (status in ('ONLINE', 'OFFLINE', 'DEGRADED')),
  health_percentage numeric(5,1) not null,
  battery_percentage numeric(5,1),
  power_source text not null,
  firmware_version text not null,
  protocol text not null,
  signal_strength numeric(5,1) not null,
  temperature_c numeric(5,1) not null,
  last_seen timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.detections (
  id uuid primary key default gen_random_uuid(),
  target_id text not null,
  object_type text not null,
  species_label text not null,
  confidence numeric(5,1),
  estimated_size_cm numeric(7,2),
  estimated_distance numeric(7,2),
  detection_status text,
  bbox jsonb,
  is_simulated boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.sonar_readings (
  id uuid primary key default gen_random_uuid(),
  target_count integer not null,
  estimated_density text,
  target_distance numeric(7,2),
  detection_intensity numeric(7,2),
  scan_status text,
  targets jsonb,
  is_simulated boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.chamber_readings (
  id uuid primary key default gen_random_uuid(),
  load_kg numeric(9,2) not null,
  capacity_kg numeric(9,2) not null,
  percentage numeric(5,1) not null,
  status text,
  is_simulated boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.gate_events (
  id uuid primary key default gen_random_uuid(),
  previous_status text not null,
  new_status text not null,
  operating_mode text not null,
  action text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.system_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null,
  description text not null,
  severity text not null,
  status text not null,
  is_simulated boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  id smallint primary key default 1 check (id = 1),
  demo_mode boolean not null default true,
  simulation_speed text not null default 'NORMAL',
  auto_update boolean not null default true,
  notify_detections boolean not null default true,
  notify_chamber_warning boolean not null default true,
  notify_device_offline boolean not null default true,
  notify_gate_changes boolean not null default true,
  theme text not null default 'dark',
  chamber_capacity_kg numeric(9,2) not null default 500,
  smart_gate_confidence_threshold numeric(5,1) not null default 86,
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id text primary key,
  title text not null,
  message text not null,
  severity text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists detections_created_at_idx on public.detections(created_at desc);
create index if not exists sonar_created_at_idx on public.sonar_readings(created_at desc);
create index if not exists chamber_created_at_idx on public.chamber_readings(created_at desc);
create index if not exists gate_events_created_at_idx on public.gate_events(created_at desc);
create index if not exists system_events_created_at_idx on public.system_events(created_at desc);

alter table public.devices enable row level security;
alter table public.detections enable row level security;
alter table public.sonar_readings enable row level security;
alter table public.chamber_readings enable row level security;
alter table public.gate_events enable row level security;
alter table public.system_events enable row level security;
alter table public.settings enable row level security;
alter table public.notifications enable row level security;
