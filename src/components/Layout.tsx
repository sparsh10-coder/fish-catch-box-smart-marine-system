import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Box,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Cpu,
  DoorOpen,
  Fish,
  History,
  LayoutDashboard,
  Menu,
  Pause,
  Play,
  Radar,
  ScanEye,
  Settings,
  X,
} from 'lucide-react';
import { useSystem } from '../context/SystemContext';
import type { NavigationTab } from '../shared/types';

interface NavItem {
  id: NavigationTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'live-monitoring', label: 'Live Monitoring', icon: Activity },
  { id: 'ai-detection', label: 'AI Fish Detection', icon: ScanEye },
  { id: 'sonar-analytics', label: 'Sonar Analytics', icon: Radar },
  { id: 'chamber-monitoring', label: 'Chamber Monitoring', icon: Box },
  { id: 'gate-control', label: 'Gate Control', icon: DoorOpen },
  { id: 'device-management', label: 'Device Management', icon: Cpu },
  { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { id: 'event-history', label: 'Event History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const OPERATOR_AVATAR = '/src/assets/images/operator_avatar_1795787427792.jpg';

interface LayoutProps {
  activeTab: NavigationTab;
  onSelectTab: (tab: NavigationTab) => void;
  children: React.ReactNode;
}

export function Layout({ activeTab, onSelectTab, children }: LayoutProps) {
  const { data, error, toasts, dismissToast, markNotificationsRead, controlSimulation, busyAction } = useSystem();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [clock, setClock] = useState(() => new Date());
  const [avatarFailed, setAvatarFailed] = useState(false);

  const notifRef = useRef<HTMLDivElement | null>(null);
  const profileRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setClock(new Date()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const notifications = data?.notifications ?? [];
  const unreadCount = notifications.filter((n) => !n.read).length;
  const isOnline = !error && (data?.summary.online_devices ?? 0) > 0;
  const simRunning = data?.simulation.running ?? false;
  const demoMode = data?.settings.demo_mode ?? true;

  const formattedDate = clock.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
  const formattedTime = clock.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const handleNavClick = (id: NavigationTab) => {
    onSelectTab(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-100 text-slate-900 dark:bg-[#050d1a] dark:text-slate-100 transition-colors duration-200">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className={`hidden lg:flex flex-col shrink-0 border-r border-slate-200 dark:border-cyan-950/80 bg-white/90 dark:bg-[#071326]/95 backdrop-blur-xl transition-all duration-200 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[258px]'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-cyan-950/80">
          <button
            type="button"
            onClick={() => handleNavClick('overview')}
            className="flex items-center gap-2.5 text-left min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded-lg"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center text-white shrink-0 shadow-sm shadow-cyan-500/20">
              <Fish className="w-5 h-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <div className="font-display font-bold text-sm tracking-tight text-slate-900 dark:text-white whitespace-nowrap truncate">
                  FISH CATCH BOX
                </div>
                <div className="text-[11px] text-slate-500 dark:text-cyan-300/75 whitespace-nowrap truncate">
                  Marine Control Console
                </div>
              </div>
            )}
          </button>

          <button
            type="button"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 transition-colors shrink-0"
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 py-4 px-2.5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-cyan-500/12 text-cyan-700 dark:bg-cyan-500/15 dark:text-cyan-300'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-slate-100 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-cyan-600 dark:text-cyan-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Bottom Simulation Control */}
        <div className="p-3 border-t border-slate-200 dark:border-cyan-950/80">
          {sidebarCollapsed ? (
            <button
              type="button"
              aria-label={simRunning ? 'Pause live simulation' : 'Start live simulation'}
              disabled={busyAction !== null}
              onClick={() => void controlSimulation(simRunning ? 'PAUSE' : 'START')}
              className="w-full h-10 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-cyan-300 hover:bg-cyan-500/20 transition-colors"
            >
              {simRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          ) : (
            <div className="rounded-lg p-3 bg-slate-100/90 dark:bg-[#0b1b33] border border-slate-200 dark:border-cyan-900/40 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-slate-300">Simulation Engine</span>
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    simRunning ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {simRunning ? 'RUNNING' : 'PAUSED'}
                </span>
              </div>
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => void controlSimulation(simRunning ? 'PAUSE' : 'START')}
                className="w-full py-1.5 px-3 rounded-md text-xs font-medium flex items-center justify-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 text-white transition-colors whitespace-nowrap disabled:opacity-60"
              >
                {simRunning ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    Pause Simulation
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    Start Simulation
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside
            aria-label="Mobile Navigation Drawer"
            className="relative w-72 max-w-[85vw] h-full bg-white dark:bg-[#071326] border-r border-slate-200 dark:border-cyan-950 flex flex-col z-10 shadow-2xl"
          >
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-cyan-950">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center text-white">
                  <Fish className="w-4 h-4" />
                </div>
                <span className="font-display font-bold text-sm text-slate-900 dark:text-white">
                  FISH CATCH BOX
                </span>
              </div>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium transition-colors ${
                      active
                        ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 px-4 lg:px-6 flex items-center justify-between gap-4 border-b border-slate-200 dark:border-cyan-950/80 bg-white/90 dark:bg-[#061122]/90 backdrop-blur-xl">
          {/* Left: Mobile Menu + Brand/Active View */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5 min-w-0">
              <div className="lg:hidden w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center text-white shrink-0">
                <Fish className="w-4 h-4" />
              </div>
              <span className="font-display font-bold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
                FISH CATCH BOX
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <span className="hidden sm:inline text-sm font-medium text-slate-600 dark:text-slate-300 truncate">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </span>
            </div>
          </div>

          {/* Right: Status, Demo Mode, Date/Time, Notifications, Profile */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            {/* Live System Status & Demo Mode Text Readout */}
            <div className="hidden md:flex items-center gap-3 text-xs font-mono tabular-nums">
              <span
                className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${
                  isOnline
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                <span aria-hidden="true">{isOnline ? '●' : '✖'}</span>
                {isOnline ? 'SYSTEM ONLINE' : 'SYSTEM OFFLINE'}
              </span>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30 font-semibold whitespace-nowrap">
                {demoMode ? 'DEMO MODE' : 'HARDWARE READY'}
              </span>
            </div>

            {/* Date & Time */}
            <div className="hidden xl:flex flex-col items-end font-mono tabular-nums leading-tight text-xs">
              <span className="text-slate-800 dark:text-slate-200 font-medium">{formattedTime}</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">{formattedDate}</span>
            </div>

            {/* Notifications Dropdown */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                aria-label={`Notifications (${unreadCount} unread)`}
                aria-expanded={notifOpen}
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                className="relative p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-cyan-500 text-slate-950 font-mono text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl bg-white dark:bg-[#0a192f] border border-slate-200 dark:border-cyan-900/60 shadow-2xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-200 dark:border-cyan-900/50 flex items-center justify-between">
                    <span className="font-display font-semibold text-sm text-slate-900 dark:text-white">
                      System Notifications ({unreadCount})
                    </span>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => void markNotificationsRead()}
                        className="text-xs font-medium text-cyan-600 dark:text-cyan-400 hover:underline inline-flex items-center gap-1"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-500 dark:text-slate-400">
                        No recent notifications.
                      </div>
                    ) : (
                      notifications.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => void markNotificationsRead(item.id)}
                          className={`w-full text-left px-4 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                            !item.read ? 'bg-cyan-50/50 dark:bg-cyan-950/25' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-0.5">
                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              {item.title}
                            </span>
                            <span
                              className={`text-[10px] font-mono font-semibold ${
                                item.severity === 'CRITICAL'
                                  ? 'text-rose-500'
                                  : item.severity === 'WARNING'
                                    ? 'text-amber-500'
                                    : item.severity === 'SUCCESS'
                                      ? 'text-emerald-500'
                                      : 'text-cyan-500'
                              }`}
                            >
                              {item.severity}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                            {item.message}
                          </p>
                          <div className="mt-1 text-[10px] font-mono text-slate-400 tabular-nums">
                            {new Date(item.created_at).toLocaleTimeString()} {!item.read ? '· Unread' : ''}
                          </div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Profile */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                aria-label="Operator profile menu"
                aria-expanded={profileOpen}
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2.5 p-1 pr-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
              >
                {!avatarFailed ? (
                  <img
                    src={OPERATOR_AVATAR}
                    alt="Marine Operator Avatar"
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarFailed(true)}
                    className="w-8 h-8 rounded-full object-cover border border-cyan-500/40"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-cyan-600 text-white text-xs font-bold flex items-center justify-center">
                    MO
                  </div>
                )}
                <div className="hidden sm:block text-left leading-tight">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                    Dr. Maya Lin
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    Marine Systems Lead
                  </div>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white dark:bg-[#0a192f] border border-slate-200 dark:border-cyan-900/60 shadow-2xl p-4 z-50 space-y-3">
                  <div>
                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Dr. Maya Lin</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Avishkaar Season 4 · Marine Robotics
                    </div>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs space-y-1 text-slate-600 dark:text-slate-300">
                    <div className="flex justify-between">
                      <span>Storage Engine</span>
                      <span className="font-mono text-cyan-600 dark:text-cyan-400">
                        {data?.summary.storage_backend === 'SUPABASE_POSTGRES' ? 'Supabase PG' : 'Local Demo'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Operating Mode</span>
                      <span className="font-mono">{data?.gate.operating_mode ?? 'SMART'}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onSelectTab('settings');
                    }}
                    className="w-full py-2 px-3 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-cyan-500/15 text-slate-800 dark:text-slate-200 transition-colors"
                  >
                    Open System Settings
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1600px] w-full mx-auto">
          {error && (
            <div
              role="alert"
              className="mb-5 p-4 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-200 text-sm flex items-center justify-between gap-4"
            >
              <span>Connection issue: {error}</span>
            </div>
          )}
          {children}
        </main>
      </div>

      {/* Live Toast Feedback Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-lg px-4 py-3 shadow-xl border text-xs font-medium flex items-center justify-between gap-3 backdrop-blur-md ${
              toast.tone === 'success'
                ? 'bg-emerald-950/95 border-emerald-500/40 text-emerald-100'
                : toast.tone === 'warning'
                  ? 'bg-amber-950/95 border-amber-500/40 text-amber-100'
                  : toast.tone === 'error'
                    ? 'bg-rose-950/95 border-rose-500/40 text-rose-100'
                    : 'bg-slate-900/95 border-cyan-500/40 text-cyan-50'
            }`}
          >
            <span>{toast.text}</span>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
              className="text-white/60 hover:text-white shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
