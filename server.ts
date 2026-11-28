import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { store } from './server/store.ts';
import { buildAnalyticsCsv } from './src/shared/simulationLogic.ts';
import type { EventSeverity, OperatingMode, SimulationSpeed } from './src/shared/types.ts';

const PORT = Number(process.env.PORT) || 3000;
const VALID_MODES = new Set<OperatingMode>(['SMART', 'MANUAL']);
const VALID_SEVERITIES = new Set<EventSeverity>(['INFO', 'SUCCESS', 'WARNING', 'CRITICAL']);
const VALID_SPEEDS = new Set<SimulationSpeed>(['SLOW', 'NORMAL', 'FAST']);
const CONTROL_API_KEY = process.env.CONTROL_API_KEY?.trim();

function requireControlApiKey(req: Request, res: Response, next: NextFunction): void {
  if (!CONTROL_API_KEY) {
    next();
    return;
  }

  const suppliedKey = req.header('x-api-key');
  if (suppliedKey === CONTROL_API_KEY) {
    next();
    return;
  }

  res.status(401).json({ error: 'Control API key required' });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  // Health & API routes
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'FISH CATCH BOX API',
      storage: store.getStorageBackend(),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/dashboard', (_req: Request, res: Response) => {
    res.json(store.getDashboardSnapshot());
  });

  app.get('/api/sensors', (_req: Request, res: Response) => {
    res.json(store.getSensors());
  });

  app.get('/api/detections', (req: Request, res: Response) => {
    const limit = Number(req.query.limit) || 30;
    res.json({ detections: store.getDetections(limit), is_simulated: true });
  });

  app.post('/api/simulate-detection', requireControlApiKey, (_req: Request, res: Response) => {
    const detection = store.simulateDetection('OPERATOR');
    res.status(201).json({
      detection,
      dashboard: store.getDashboardSnapshot(),
    });
  });

  app.get('/api/sonar', (_req: Request, res: Response) => {
    res.json(store.getSonar());
  });

  app.post('/api/sonar/scan', requireControlApiKey, (_req: Request, res: Response) => {
    const reading = store.runSonarScan('OPERATOR');
    res.status(201).json({
      reading,
      dashboard: store.getDashboardSnapshot(),
    });
  });

  app.get('/api/chamber', (_req: Request, res: Response) => {
    res.json(store.getChamber());
  });

  app.post('/api/chamber/adjust', requireControlApiKey, (req: Request, res: Response) => {
    const delta = Number(req.body?.delta_kg);
    if (!Number.isFinite(delta) || delta < -500 || delta > 500) {
      res.status(400).json({ error: 'delta_kg must be a finite number between -500 and 500' });
      return;
    }
    const reason =
      typeof req.body?.reason === 'string' && req.body.reason.trim().length > 0
        ? req.body.reason.trim().slice(0, 140)
        : undefined;
    const reading = store.adjustChamberLoad(delta, reason);
    res.json({ reading, dashboard: store.getDashboardSnapshot() });
  });

  app.get('/api/gate', (_req: Request, res: Response) => {
    res.json(store.getGate());
  });

  app.post('/api/gate/open', requireControlApiKey, (_req: Request, res: Response) => {
    const gate = store.commandGate('OPEN');
    res.json({ gate, dashboard: store.getDashboardSnapshot() });
  });

  app.post('/api/gate/close', requireControlApiKey, (_req: Request, res: Response) => {
    const gate = store.commandGate('CLOSED');
    res.json({ gate, dashboard: store.getDashboardSnapshot() });
  });

  app.post('/api/gate/stop', requireControlApiKey, (_req: Request, res: Response) => {
    const gate = store.commandGate('STOP');
    res.json({ gate, dashboard: store.getDashboardSnapshot() });
  });

  app.post('/api/mode', requireControlApiKey, (req: Request, res: Response) => {
    const mode = String(req.body?.mode ?? '').toUpperCase() as OperatingMode;
    if (!VALID_MODES.has(mode)) {
      res.status(400).json({ error: 'mode must be SMART or MANUAL' });
      return;
    }
    const gate = store.setOperatingMode(mode);
    res.json({ gate, dashboard: store.getDashboardSnapshot() });
  });

  app.get('/api/events', (req: Request, res: Response) => {
    const type = typeof req.query.type === 'string' ? req.query.type : undefined;
    const severity = typeof req.query.severity === 'string' ? req.query.severity : undefined;
    const date = typeof req.query.date === 'string' ? req.query.date : undefined;
    res.json({ events: store.getEvents({ type, severity, date }) });
  });

  app.post('/api/events', requireControlApiKey, (req: Request, res: Response) => {
    const event_type = typeof req.body?.event_type === 'string' ? req.body.event_type.trim() : '';
    const description = typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const severity = (String(req.body?.severity ?? 'INFO').toUpperCase() as EventSeverity);

    if (!event_type || !description) {
      res.status(400).json({ error: 'event_type and description are required' });
      return;
    }
    if (!VALID_SEVERITIES.has(severity)) {
      res.status(400).json({ error: 'Invalid severity value' });
      return;
    }
    const event = store.addManualEvent({ event_type, description, severity });
    res.status(201).json({ event, dashboard: store.getDashboardSnapshot() });
  });

  app.delete('/api/events', requireControlApiKey, (_req: Request, res: Response) => {
    const event = store.clearEvents();
    res.json({ cleared: true, event, dashboard: store.getDashboardSnapshot() });
  });

  app.get('/api/analytics', (req: Request, res: Response) => {
    const view = req.query.view === 'weekly' ? 'weekly' : 'daily';
    const dateFrom = typeof req.query.date_from === 'string' ? req.query.date_from : undefined;
    const dateTo = typeof req.query.date_to === 'string' ? req.query.date_to : undefined;
    res.json(store.getAnalytics({ view, dateFrom, dateTo }));
  });

  app.get('/api/analytics/csv', (req: Request, res: Response) => {
    const view = req.query.view === 'weekly' ? 'weekly' : 'daily';
    const dateFrom = typeof req.query.date_from === 'string' ? req.query.date_from : undefined;
    const dateTo = typeof req.query.date_to === 'string' ? req.query.date_to : undefined;
    const payload = store.getAnalytics({ view, dateFrom, dateTo });
    const csv = buildAnalyticsCsv(payload);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="fish-catch-box-${view}-report-${new Date().toISOString().slice(0, 10)}.csv"`
    );
    res.send(csv);
  });

  app.get('/api/devices', (_req: Request, res: Response) => {
    res.json({ devices: store.getDevices() });
  });

  app.post('/api/devices/refresh', requireControlApiKey, (_req: Request, res: Response) => {
    const devices = store.refreshDevices();
    res.json({ devices, dashboard: store.getDashboardSnapshot() });
  });

  app.post('/api/devices/:id/toggle', requireControlApiKey, (req: Request, res: Response) => {
    const id = String(req.params.id ?? '').trim();
    if (!id || id.length > 64) {
      res.status(400).json({ error: 'Invalid device ID' });
      return;
    }
    const updated = store.toggleDeviceOnline(id);
    if (!updated) {
      res.status(404).json({ error: 'Device not found' });
      return;
    }
    res.json({ device: updated, dashboard: store.getDashboardSnapshot() });
  });

  app.get('/api/notifications', (_req: Request, res: Response) => {
    res.json({ notifications: store.getNotifications() });
  });

  app.post('/api/notifications/read', requireControlApiKey, (req: Request, res: Response) => {
    const id = typeof req.body?.id === 'string' ? req.body.id : undefined;
    const notifications = store.markNotificationsRead(id);
    res.json({ notifications, dashboard: store.getDashboardSnapshot() });
  });

  app.post('/api/simulation', requireControlApiKey, (req: Request, res: Response) => {
    const action = String(req.body?.action ?? '').toUpperCase();
    if (!['START', 'PAUSE', 'RESET', 'TICK'].includes(action)) {
      res.status(400).json({ error: 'action must be START, PAUSE, RESET, or TICK' });
      return;
    }
    const simulation = store.controlSimulation(action as 'START' | 'PAUSE' | 'RESET' | 'TICK');
    res.json({ simulation, dashboard: store.getDashboardSnapshot() });
  });

  app.get('/api/settings', (_req: Request, res: Response) => {
    res.json(store.getSettings());
  });

  app.post('/api/settings', requireControlApiKey, (req: Request, res: Response) => {
    const body = req.body ?? {};
    const update: Record<string, unknown> = {};

    if (typeof body.demo_mode === 'boolean') update.demo_mode = body.demo_mode;
    if (typeof body.auto_update === 'boolean') update.auto_update = body.auto_update;
    if (typeof body.notify_detections === 'boolean') update.notify_detections = body.notify_detections;
    if (typeof body.notify_chamber_warning === 'boolean') update.notify_chamber_warning = body.notify_chamber_warning;
    if (typeof body.notify_device_offline === 'boolean') update.notify_device_offline = body.notify_device_offline;
    if (typeof body.notify_gate_changes === 'boolean') update.notify_gate_changes = body.notify_gate_changes;
    if (body.theme === 'dark' || body.theme === 'light') update.theme = body.theme;
    if (typeof body.simulation_speed === 'string' && VALID_SPEEDS.has(body.simulation_speed as SimulationSpeed)) {
      update.simulation_speed = body.simulation_speed;
    }
    if (typeof body.chamber_capacity_kg === 'number' && Number.isFinite(body.chamber_capacity_kg)) {
      update.chamber_capacity_kg = body.chamber_capacity_kg;
    }
    if (
      typeof body.smart_gate_confidence_threshold === 'number' &&
      Number.isFinite(body.smart_gate_confidence_threshold)
    ) {
      update.smart_gate_confidence_threshold = body.smart_gate_confidence_threshold;
    }

    const settings = store.updateSettings(update);
    res.json({ settings, dashboard: store.getDashboardSnapshot() });
  });

  app.post('/api/reset', requireControlApiKey, (_req: Request, res: Response) => {
    const dashboard = store.resetDemoData();
    res.json({ reset: true, dashboard });
  });

  // Unknown API route handler
  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // JSON error handler
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[FISH CATCH BOX API Error]', err.message);
    res.status(500).json({ error: 'Internal server error' });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(process.cwd(), 'dist');

  if (isProd && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[FISH CATCH BOX] Server listening on http://localhost:${PORT} (${store.getStorageBackend()})`);
  });
}

startServer().catch((err) => {
  console.error('[FISH CATCH BOX] Failed to boot server:', err);
  process.exit(1);
});
