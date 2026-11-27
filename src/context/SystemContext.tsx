import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import type {
  DashboardSnapshot,
  DetectionRecord,
  OperatingMode,
  SonarReading,
  SystemSettings,
} from '../shared/types';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}

interface SystemContextValue {
  data: DashboardSnapshot | null;
  loading: boolean;
  busyAction: string | null;
  error: string | null;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  refresh: () => Promise<void>;
  openGate: () => Promise<void>;
  closeGate: () => Promise<void>;
  stopGate: () => Promise<void>;
  setMode: (mode: OperatingMode) => Promise<void>;
  simulateDetection: () => Promise<DetectionRecord | null>;
  runSonarScan: () => Promise<SonarReading | null>;
  adjustChamber: (deltaKg: number, reason?: string) => Promise<void>;
  refreshDevices: () => Promise<void>;
  toggleDevice: (id: string) => Promise<void>;
  clearEvents: () => Promise<void>;
  controlSimulation: (action: 'START' | 'PAUSE' | 'RESET' | 'TICK') => Promise<void>;
  markNotificationsRead: (id?: string) => Promise<void>;
  updateSettings: (partial: Partial<SystemSettings>) => Promise<void>;
  resetDemo: () => Promise<void>;
}

const SystemContext = createContext<SystemContextValue | null>(null);

export function SystemProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<DashboardSnapshot | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const mountedRef = useRef(true);

  const pushToast = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ id, text, tone }, ...prev].slice(0, 4));
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refresh = useCallback(async () => {
    try {
      const snapshot = await api.getDashboard();
      if (!mountedRef.current) return;
      setData(snapshot);
      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(err instanceof Error ? err.message : 'Unable to reach Fish Catch Box API');
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    void refresh();
    return () => {
      mountedRef.current = false;
    };
  }, [refresh]);

  // Sync dark/light theme class on <html>
  const currentTheme = data?.settings.theme ?? 'dark';
  useEffect(() => {
    const root = document.documentElement;
    if (currentTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [currentTheme]);

  // Poll backend cleanly when auto_update is enabled or gate is mid-movement
  const autoUpdate = data?.settings.auto_update ?? true;
  const gateMoving = data?.gate.status === 'MOVING';
  useEffect(() => {
    if (!autoUpdate && !gateMoving) return;
    const intervalMs = gateMoving ? 750 : 3200;
    const id = window.setInterval(() => {
      void refresh();
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [autoUpdate, gateMoving, refresh]);

  const runAction = useCallback(
    async <T,>(
      actionKey: string,
      fn: () => Promise<{ dashboard: DashboardSnapshot } & T>,
      successMsg?: string,
      tone: ToastMessage['tone'] = 'success'
    ): Promise<({ dashboard: DashboardSnapshot } & T) | null> => {
      setBusyAction(actionKey);
      try {
        const res = await fn();
        if (mountedRef.current) {
          setData(res.dashboard);
          setError(null);
          if (successMsg) pushToast(successMsg, tone);
        }
        return res;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Action failed';
        if (mountedRef.current) {
          pushToast(msg, 'error');
        }
        return null;
      } finally {
        if (mountedRef.current) {
          setBusyAction(null);
        }
      }
    },
    [pushToast]
  );

  const openGate = useCallback(async () => {
    await runAction('gate-open', api.openGate, 'Gate opening command dispatched (Demo Simulation)', 'success');
    window.setTimeout(() => void refresh(), 950);
  }, [refresh, runAction]);

  const closeGate = useCallback(async () => {
    await runAction('gate-close', api.closeGate, 'Gate closing command dispatched (Demo Simulation)', 'info');
    window.setTimeout(() => void refresh(), 950);
  }, [refresh, runAction]);

  const stopGate = useCallback(async () => {
    await runAction('gate-stop', api.stopGate, 'Emergency software stop activated — movement halted', 'warning');
  }, [runAction]);

  const setMode = useCallback(
    async (mode: OperatingMode) => {
      await runAction(
        `mode-${mode}`,
        () => api.setMode(mode),
        `Switched to ${mode === 'SMART' ? 'Smart Mode' : 'Manual Mode'}`,
        'info'
      );
    },
    [runAction]
  );

  const simulateDetection = useCallback(async () => {
    const res = await runAction('sim-detection', api.simulateDetection);
    if (res?.detection) {
      pushToast(
        `Detected ${res.detection.object_type} (${res.detection.target_id} · ${res.detection.confidence}% DEMO)`,
        res.detection.object_type === 'Target Fish' ? 'success' : 'warning'
      );
      return res.detection;
    }
    return null;
  }, [pushToast, runAction]);

  const runSonarScan = useCallback(async () => {
    const res = await runAction('sonar-scan', api.runSonarScan);
    if (res?.reading) {
      pushToast(
        `Sonar scan complete: ${res.reading.target_count} contacts · nearest ${res.reading.target_distance}m`,
        'info'
      );
      return res.reading;
    }
    return null;
  }, [pushToast, runAction]);

  const adjustChamber = useCallback(
    async (deltaKg: number, reason?: string) => {
      await runAction(
        'chamber-adjust',
        () => api.adjustChamber(deltaKg, reason),
        deltaKg >= 0 ? `Simulated chamber intake (+${deltaKg} kg)` : `Simulated chamber unload (${deltaKg} kg)`,
        'info'
      );
    },
    [runAction]
  );

  const refreshDevices = useCallback(async () => {
    await runAction('refresh-devices', api.refreshDevices, 'All subsea device diagnostics refreshed', 'success');
  }, [runAction]);

  const toggleDevice = useCallback(
    async (id: string) => {
      await runAction(`toggle-device-${id}`, () => api.toggleDevice(id), 'Device connectivity state updated', 'info');
    },
    [runAction]
  );

  const clearEvents = useCallback(async () => {
    await runAction('clear-events', api.clearEvents, 'Demo event log cleared', 'info');
  }, [runAction]);

  const controlSimulation = useCallback(
    async (action: 'START' | 'PAUSE' | 'RESET' | 'TICK') => {
      const labels: Record<typeof action, string> = {
        START: 'Live simulation engine started',
        PAUSE: 'Live simulation engine paused',
        RESET: 'Demo simulation reset to baseline',
        TICK: 'Simulation cycle stepped forward',
      };
      await runAction(`sim-${action}`, () => api.controlSimulation(action), labels[action], 'info');
    },
    [runAction]
  );

  const markNotificationsRead = useCallback(
    async (id?: string) => {
      await runAction('mark-read', () => api.markNotificationsRead(id));
    },
    [runAction]
  );

  const updateSettings = useCallback(
    async (partial: Partial<SystemSettings>) => {
      await runAction('update-settings', () => api.updateSettings(partial), 'Settings saved', 'success');
    },
    [runAction]
  );

  const resetDemo = useCallback(async () => {
    await runAction('reset-demo', api.resetDemo, 'All demo data reset to baseline state', 'info');
  }, [runAction]);

  return (
    <SystemContext.Provider
      value={{
        data,
        loading,
        busyAction,
        error,
        toasts,
        dismissToast,
        refresh,
        openGate,
        closeGate,
        stopGate,
        setMode,
        simulateDetection,
        runSonarScan,
        adjustChamber,
        refreshDevices,
        toggleDevice,
        clearEvents,
        controlSimulation,
        markNotificationsRead,
        updateSettings,
        resetDemo,
      }}
    >
      {children}
    </SystemContext.Provider>
  );
}

export function useSystem(): SystemContextValue {
  const ctx = useContext(SystemContext);
  if (!ctx) {
    throw new Error('useSystem must be used inside SystemProvider');
  }
  return ctx;
}
