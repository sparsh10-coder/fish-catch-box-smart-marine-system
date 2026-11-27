import React, { useMemo, useState } from 'react';
import { Filter, Search, Trash2 } from 'lucide-react';
import { useSystem } from '../context/SystemContext';

export function EventHistoryPage() {
  const { data, busyAction, clearEvents } = useSystem();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const events = data?.recent_events ?? [];

  const eventTypes = useMemo(() => {
    const unique = new Set<string>(events.map((e) => e.event_type));
    return ['ALL', ...Array.from(unique)];
  }, [events]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return events.filter((evt) => {
      if (typeFilter !== 'ALL' && evt.event_type !== typeFilter) return false;
      if (severityFilter !== 'ALL' && evt.severity !== severityFilter) return false;
      if (dateFilter && !evt.created_at.startsWith(dateFilter)) return false;
      if (
        q &&
        !evt.event_type.toLowerCase().includes(q) &&
        !evt.description.toLowerCase().includes(q) &&
        !evt.status.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [dateFilter, events, search, severityFilter, typeFilter]);

  if (!data) return null;

  const handleConfirmClear = async () => {
    await clearEvents();
    setConfirmClear(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Event History
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Complete audit log of detections, gate operations, chamber load transitions, device alerts, and mode switches.
          </p>
        </div>

        <button
          type="button"
          disabled={busyAction !== null}
          onClick={() => setConfirmClear(true)}
          className="px-4 py-2 rounded-lg text-xs font-semibold border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-500/20 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear Demo Events
        </button>
      </div>

      {/* Inline Confirmation Dialog */}
      {confirmClear && (
        <div
          role="alertdialog"
          aria-labelledby="clear-events-heading"
          className="rounded-xl p-4 border border-rose-500/50 bg-rose-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h2 id="clear-events-heading" className="text-sm font-semibold text-rose-700 dark:text-rose-200">
              Confirm clearing all demo event records?
            </h2>
            <p className="text-xs text-rose-700/80 dark:text-rose-200/80 mt-0.5">
              This will clear the current event history log in Demo Mode and insert a fresh baseline audit entry.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => void handleConfirmClear()}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white"
            >
              Confirm Clear
            </button>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <section className="marine-panel rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <label className="flex flex-col gap-1 text-xs">
          <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
            <Search className="w-3.5 h-3.5" /> Search Events
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search target ID, gate, chamber..."
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#07152a] border border-slate-300 dark:border-cyan-900/70 text-slate-800 dark:text-slate-200 text-xs"
          />
        </label>

        <label className="flex flex-col gap-1 text-xs">
          <span className="text-slate-500 dark:text-slate-400 inline-flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Event Type
          </span>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#07152a] border border-slate-300 dark:border-cyan-900/70 text-slate-800 dark:text-slate-200 text-xs"
          >
            {eventTypes.map((t) => (
              <option key={t} value={t}>
                {t === 'ALL' ? 'All Event Types' : t}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Severity</span>
          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#07152a] border border-slate-300 dark:border-cyan-900/70 text-slate-800 dark:text-slate-200 text-xs"
          >
            <option value="ALL">All Severities</option>
            <option value="INFO">INFO</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="WARNING">WARNING</option>
            <option value="CRITICAL">CRITICAL</option>
          </select>
        </label>

        <label className="flex flex-col gap-1 text-xs">
          <span className="text-slate-500 dark:text-slate-400">Date</span>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#07152a] border border-slate-300 dark:border-cyan-900/70 text-slate-800 dark:text-slate-200 font-mono text-xs"
          />
        </label>
      </section>

      {/* Event Table */}
      <section className="marine-panel rounded-xl p-5">
        <div className="flex items-center justify-between mb-4 text-xs">
          <span className="font-semibold text-slate-800 dark:text-slate-200">
            Showing {filtered.length} of {events.length} logged events
          </span>
          {(search || typeFilter !== 'ALL' || severityFilter !== 'ALL' || dateFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setTypeFilter('ALL');
                setSeverityFilter('ALL');
                setDateFilter('');
              }}
              className="text-cyan-600 dark:text-cyan-400 hover:underline font-medium"
            >
              Reset Filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            No events match the active filters. Adjust or reset filters to inspect logged system activity.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-cyan-950 text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Timestamp</th>
                  <th className="py-2.5 pr-4">Event Type</th>
                  <th className="py-2.5 pr-4">Description</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Severity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-cyan-950/60">
                {filtered.map((evt) => (
                  <tr key={evt.id} className="hover:bg-slate-100/70 dark:hover:bg-slate-800/40">
                    <td className="py-2.5 pr-4 font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {new Date(evt.created_at).toLocaleString()}
                    </td>
                    <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                      {evt.event_type}
                    </td>
                    <td className="py-2.5 pr-4 text-slate-700 dark:text-slate-300">
                      {evt.description}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {evt.status}
                    </td>
                    <td className="py-2.5 text-right font-mono font-semibold whitespace-nowrap">
                      <span
                        className={
                          evt.severity === 'CRITICAL'
                            ? 'text-rose-500'
                            : evt.severity === 'WARNING'
                              ? 'text-amber-500'
                              : evt.severity === 'SUCCESS'
                                ? 'text-emerald-500'
                                : 'text-cyan-500'
                        }
                      >
                        {evt.severity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
