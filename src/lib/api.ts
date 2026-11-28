import type {
  AnalyticsPayload,
  DashboardSnapshot,
  DetectionRecord,
  OperatingMode,
  SonarReading,
  SystemSettings,
} from '../shared/types';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const controlApiKey = (import.meta as ImportMeta & { env?: { VITE_CONTROL_API_KEY?: string } }).env?.VITE_CONTROL_API_KEY;
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(controlApiKey ? { 'x-api-key': controlApiKey } : {}),
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const errBody = await res.json();
      if (errBody && typeof errBody.error === 'string') {
        message = errBody.error;
      }
    } catch {
      // ignore json parse failure
    }
    throw new Error(message);
  }

  return (await res.json()) as T;
}

export const api = {
  getDashboard: () => requestJson<DashboardSnapshot>('/api/dashboard'),

  openGate: () => requestJson<{ dashboard: DashboardSnapshot }>('/api/gate/open', { method: 'POST' }),

  closeGate: () => requestJson<{ dashboard: DashboardSnapshot }>('/api/gate/close', { method: 'POST' }),

  stopGate: () => requestJson<{ dashboard: DashboardSnapshot }>('/api/gate/stop', { method: 'POST' }),

  setMode: (mode: OperatingMode) =>
    requestJson<{ dashboard: DashboardSnapshot }>('/api/mode', {
      method: 'POST',
      body: JSON.stringify({ mode }),
    }),

  simulateDetection: () =>
    requestJson<{ detection: DetectionRecord; dashboard: DashboardSnapshot }>('/api/simulate-detection', {
      method: 'POST',
    }),

  runSonarScan: () =>
    requestJson<{ reading: SonarReading; dashboard: DashboardSnapshot }>('/api/sonar/scan', {
      method: 'POST',
    }),

  adjustChamber: (delta_kg: number, reason?: string) =>
    requestJson<{ dashboard: DashboardSnapshot }>('/api/chamber/adjust', {
      method: 'POST',
      body: JSON.stringify({ delta_kg, reason }),
    }),

  refreshDevices: () =>
    requestJson<{ dashboard: DashboardSnapshot }>('/api/devices/refresh', { method: 'POST' }),

  toggleDevice: (id: string) =>
    requestJson<{ dashboard: DashboardSnapshot }>(`/api/devices/${encodeURIComponent(id)}/toggle`, {
      method: 'POST',
    }),

  clearEvents: () => requestJson<{ dashboard: DashboardSnapshot }>('/api/events', { method: 'DELETE' }),

  controlSimulation: (action: 'START' | 'PAUSE' | 'RESET' | 'TICK') =>
    requestJson<{ dashboard: DashboardSnapshot }>('/api/simulation', {
      method: 'POST',
      body: JSON.stringify({ action }),
    }),

  markNotificationsRead: (id?: string) =>
    requestJson<{ dashboard: DashboardSnapshot }>('/api/notifications/read', {
      method: 'POST',
      body: JSON.stringify(id ? { id } : {}),
    }),

  updateSettings: (settings: Partial<SystemSettings>) =>
    requestJson<{ dashboard: DashboardSnapshot }>('/api/settings', {
      method: 'POST',
      body: JSON.stringify(settings),
    }),

  resetDemo: () => requestJson<{ dashboard: DashboardSnapshot }>('/api/reset', { method: 'POST' }),

  getAnalytics: (view: 'daily' | 'weekly', dateFrom?: string, dateTo?: string) => {
    const params = new URLSearchParams({ view });
    if (dateFrom) params.set('date_from', dateFrom);
    if (dateTo) params.set('date_to', dateTo);
    return requestJson<AnalyticsPayload>(`/api/analytics?${params.toString()}`);
  },

  getAnalyticsCsvUrl: (view: 'daily' | 'weekly', dateFrom?: string, dateTo?: string) => {
    const params = new URLSearchParams({ view });
    if (dateFrom) params.set('date_from', dateFrom);
    if (dateTo) params.set('date_to', dateTo);
    return `/api/analytics/csv?${params.toString()}`;
  },
};
