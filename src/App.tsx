import React, { useState } from 'react';
import { Fish, RefreshCw } from 'lucide-react';
import { SystemProvider, useSystem } from './context/SystemContext';
import { Layout } from './components/Layout';
import { OverviewPage } from './pages/OverviewPage';
import { LiveMonitoringPage } from './pages/LiveMonitoringPage';
import { AIDetectionPage } from './pages/AIDetectionPage';
import { SonarAnalyticsPage } from './pages/SonarAnalyticsPage';
import { ChamberMonitoringPage } from './pages/ChamberMonitoringPage';
import { GateControlPage } from './pages/GateControlPage';
import { DeviceManagementPage } from './pages/DeviceManagementPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { EventHistoryPage } from './pages/EventHistoryPage';
import { SettingsPage } from './pages/SettingsPage';
import type { NavigationTab } from './shared/types';

function DashboardRouter() {
  const [activeTab, setActiveTab] = useState<NavigationTab>('overview');
  const { data, loading, error, refresh } = useSystem();

  if (loading && !data) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#050d1a] text-slate-100 p-6 gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
          <Fish className="w-6 h-6" />
        </div>
        <div className="text-center space-y-1">
          <h1 className="font-display font-bold text-lg tracking-tight">FISH CATCH BOX</h1>
          <p className="text-xs font-mono text-cyan-300/80">
            Initializing Smart Marine Monitoring & Control System...
          </p>
        </div>
      </div>
    );
  }

  if (!data && error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#050d1a] text-slate-100 p-6 gap-4">
        <div className="max-w-md w-full rounded-xl border border-rose-500/40 bg-rose-950/30 p-6 text-center space-y-3">
          <h1 className="font-display font-bold text-lg text-white">Backend Connection Interrupted</h1>
          <p className="text-xs text-rose-200">{error}</p>
          <button
            type="button"
            onClick={() => void refresh()}
            className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold inline-flex items-center gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  return (
    <Layout activeTab={activeTab} onSelectTab={setActiveTab}>
      {activeTab === 'overview' && <OverviewPage onNavigate={setActiveTab} />}
      {activeTab === 'live-monitoring' && <LiveMonitoringPage />}
      {activeTab === 'ai-detection' && <AIDetectionPage />}
      {activeTab === 'sonar-analytics' && <SonarAnalyticsPage />}
      {activeTab === 'chamber-monitoring' && <ChamberMonitoringPage />}
      {activeTab === 'gate-control' && <GateControlPage />}
      {activeTab === 'device-management' && <DeviceManagementPage />}
      {activeTab === 'analytics' && <AnalyticsPage />}
      {activeTab === 'event-history' && <EventHistoryPage />}
      {activeTab === 'settings' && <SettingsPage />}
    </Layout>
  );
}

export default function App() {
  return (
    <SystemProvider>
      <DashboardRouter />
    </SystemProvider>
  );
}
