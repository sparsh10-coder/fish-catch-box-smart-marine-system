import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAnalyticsCsv,
  buildAnalyticsPayload,
  calculateChamberPercentage,
  calculateSystemHealth,
  classifyChamberStatus,
  classifyDensity,
  escapeCsvCell,
  evaluateSmartGateDecision,
  generateSimulatedDetection,
  generateSimulatedSonarReading,
  simulationSpeedToMs,
} from './simulationLogic';
import type { DeviceRecord } from './types';

test('calculateChamberPercentage computes bounded 1-decimal percentage', () => {
  assert.equal(calculateChamberPercentage(128, 500), 25.6);
  assert.equal(calculateChamberPercentage(600, 500), 100);
  assert.equal(calculateChamberPercentage(-10, 500), 0);
  assert.equal(calculateChamberPercentage(50, 0), 0);
});

test('classifyChamberStatus returns accurate thresholds', () => {
  assert.equal(classifyChamberStatus(25.6), 'NORMAL');
  assert.equal(classifyChamberStatus(40), 'MODERATE');
  assert.equal(classifyChamberStatus(72), 'HIGH');
  assert.equal(classifyChamberStatus(85), 'CAPACITY WARNING');
});

test('classifyDensity maps target counts cleanly', () => {
  assert.equal(classifyDensity(1), 'LOW');
  assert.equal(classifyDensity(4), 'MODERATE');
  assert.equal(classifyDensity(7), 'HIGH');
  assert.equal(classifyDensity(10), 'DENSE SCHOOL');
});

test('calculateSystemHealth accounts for offline and degraded devices', () => {
  const devices: DeviceRecord[] = [
    {
      id: 'd1',
      device_name: 'AI Camera',
      device_type: 'OPTICAL',
      status: 'ONLINE',
      health_percentage: 98,
      battery_percentage: null,
      power_source: '24V Bus',
      firmware_version: 'v2.4.1',
      protocol: 'RTSP/MQTT',
      signal_strength: 95,
      temperature_c: 34,
      last_seen: '2026-11-27T00:00:00Z',
      created_at: '2026-11-27T00:00:00Z',
    },
    {
      id: 'd2',
      device_name: 'Sonar Sensor',
      device_type: 'ACOUSTIC',
      status: 'OFFLINE',
      health_percentage: 96,
      battery_percentage: 88,
      power_source: '24V Bus',
      firmware_version: 'v2.1.0',
      protocol: 'RS-485',
      signal_strength: 0,
      temperature_c: 29,
      last_seen: '2026-11-27T00:00:00Z',
      created_at: '2026-11-27T00:00:00Z',
    },
  ];
  assert.equal(calculateSystemHealth(devices), 49);
});

test('generateSimulatedDetection produces deterministic valid record with seeded RNG', () => {
  let seed = 0.2;
  const rng = () => {
    seed = (seed + 0.13) % 1;
    return seed;
  };
  const detection = generateSimulatedDetection(rng, '2026-11-27T05:00:00.000Z');
  assert.equal(detection.object_type, 'Target Fish');
  assert.equal(detection.is_simulated, true);
  assert.match(detection.target_id, /^TGT-\d{4}$/);
  assert.ok(detection.confidence >= 84 && detection.confidence <= 99);
});

test('generateSimulatedSonarReading creates coherent targets and nearest distance', () => {
  const reading = generateSimulatedSonarReading(() => 0.5, '2026-11-27T05:00:00.000Z');
  assert.equal(reading.target_count, 6);
  assert.equal(reading.targets.length, 6);
  assert.equal(reading.estimated_density, 'HIGH');
  assert.ok(reading.target_distance > 0);
});

test('evaluateSmartGateDecision opens for high-confidence Target Fish and closes for capacity warning', () => {
  const targetDet = generateSimulatedDetection(() => 0.1);
  targetDet.object_type = 'Target Fish';
  targetDet.confidence = 94.5;
  targetDet.estimated_distance = 3.2;

  const openDecision = evaluateSmartGateDecision({
    mode: 'SMART',
    currentGateStatus: 'CLOSED',
    chamberPercentage: 30,
    latestDetection: targetDet,
    confidenceThreshold: 85,
  });
  assert.equal(openDecision.shouldAct, true);
  assert.equal(openDecision.nextStatus, 'OPEN');

  const capacityDecision = evaluateSmartGateDecision({
    mode: 'SMART',
    currentGateStatus: 'OPEN',
    chamberPercentage: 88,
    latestDetection: targetDet,
    confidenceThreshold: 85,
  });
  assert.equal(capacityDecision.shouldAct, true);
  assert.equal(capacityDecision.nextStatus, 'CLOSED');

  const manualDecision = evaluateSmartGateDecision({
    mode: 'MANUAL',
    currentGateStatus: 'CLOSED',
    chamberPercentage: 25,
    latestDetection: targetDet,
    confidenceThreshold: 85,
  });
  assert.equal(manualDecision.shouldAct, false);
});

test('escapeCsvCell protects against formula injection and quotes commas', () => {
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(escapeCsvCell('Hello, World'), '"Hello, World"');
  assert.equal(escapeCsvCell(128.5), '128.5');
});

test('buildAnalyticsPayload and buildAnalyticsCsv produce valid CSV output', () => {
  const det = generateSimulatedDetection(() => 0.1, '2026-11-27T05:00:00.000Z');
  const payload = buildAnalyticsPayload({
    view: 'weekly',
    detections: [det],
    chamberReadings: [],
    gateEvents: [],
    systemEvents: [],
    referenceDate: new Date('2026-11-27T05:00:00.000Z'),
  });
  assert.equal(payload.series.length, 7);
  const csv = buildAnalyticsCsv(payload);
  const lines = csv.split('\n');
  assert.equal(lines.length, 8);
  assert.ok(lines[0].includes('Target Detections'));
});

test('simulationSpeedToMs returns distinct realistic intervals', () => {
  assert.equal(simulationSpeedToMs('SLOW'), 8000);
  assert.equal(simulationSpeedToMs('NORMAL'), 4500);
  assert.equal(simulationSpeedToMs('FAST'), 2500);
});
