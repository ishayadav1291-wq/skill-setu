import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Database,
  ExternalLink,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import {
  FIREBASE_CONSOLE_DATA_URL,
  generateDemoTrafficOverview,
  TrafficAnalyticsService,
  type LiveTrafficOverview,
} from '../../services/firebase';

export const LiveTrafficPanel: React.FC = () => {
  const [dataMode, setDataMode] = useState<'live' | 'demo'>('live');
  const [liveData, setLiveData] = useState<LiveTrafficOverview | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadLiveMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const overview = await TrafficAnalyticsService.fetchLiveOverview();
      setLiveData(overview);
    } catch (err) {
      let msg = err instanceof Error ? err.message : 'Unable to read live Firestore analytics.';
      try {
        const parsed = JSON.parse(msg) as { error?: string };
        if (typeof parsed?.error === 'string' && parsed.error.trim()) {
          msg = parsed.error.trim();
        }
      } catch {
        // Keep plain message
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLiveMetrics();
  }, [loadLiveMetrics]);

  const activeData: LiveTrafficOverview | null =
    dataMode === 'demo' ? generateDemoTrafficOverview() : liveData;

  const days = activeData?.days ?? [];
  const maxVisits = Math.max(...days.map((d) => d.visits), 1);

  return (
    <div className="bg-white dark:bg-[#0D1836] rounded-3xl border border-slate-200 dark:border-[#1E2D52] overflow-hidden shadow-xs transition-colors">
      {/* Header & Controls */}
      <div className="p-6 border-b border-slate-200/80 dark:border-[#1E2D52] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Developer Monitoring · Free-Tier Firestore Daily Aggregates
          </div>
          <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-0.5 flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#F28C28]" />
            <span>Website Traffic & Database Overview</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Tracks 1 compact document per day (deduplicated per browser session) plus live Firestore record counts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Live vs Demo Switch */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#101C3A] rounded-xl">
            <button
              onClick={() => setDataMode('live')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                dataMode === 'live'
                  ? 'bg-white dark:bg-[#1E2E54] text-slate-900 dark:text-white shadow-xs font-bold'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Live Firestore
            </button>
            <button
              onClick={() => setDataMode('demo')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                dataMode === 'demo'
                  ? 'bg-[#F28C28] text-slate-950 font-bold shadow-xs'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Demo Preview
            </button>
          </div>

          {dataMode === 'live' && (
            <button
              onClick={() => void loadLiveMetrics()}
              disabled={loading}
              className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-[#1E2D52] hover:bg-slate-50 dark:hover:bg-[#152347] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          )}

          <a
            href={FIREBASE_CONSOLE_DATA_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-[#1F4E79] hover:bg-[#143552] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Database className="w-3.5 h-3.5 text-[#F28C28]" />
            <span>Open Firebase Console</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>

      {/* Clear Banner when Demo Preview is Active */}
      {dataMode === 'demo' && (
        <div className="px-6 py-2.5 bg-amber-50 dark:bg-amber-950/30 border-b border-amber-200/80 dark:border-amber-800/50 text-xs text-amber-800 dark:text-amber-300 flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>Demo Preview Mode:</strong> Showing simulated 7-day sample numbers for presentations. Your real Firestore database is untouched.
          </span>
          <button
            onClick={() => setDataMode('live')}
            className="font-bold underline cursor-pointer"
          >
            Switch back to Live Data
          </button>
        </div>
      )}

      {/* Body */}
      <div className="p-6 space-y-6">
        {dataMode === 'live' && loading && !liveData ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-24 bg-slate-100 dark:bg-slate-800/60 rounded-2xl" />
            ))}
          </div>
        ) : dataMode === 'live' && error && !liveData ? (
          <div className="p-4 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold">Could not load live Firestore metrics</div>
              <p className="opacity-90 break-all">{error}</p>
            </div>
          </div>
        ) : activeData ? (
          <>
            {/* 4-Column Primary KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-[#101C3A] border border-slate-200/80 dark:border-[#1E2D52]">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Site Sessions ({days.length > 0 ? `Last ${days.length}d` : 'Today'})
                </div>
                <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {activeData.totals.visits.toLocaleString('en-IN')}
                </div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  Deduplicated 1 write / session
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-[#101C3A] border border-slate-200/80 dark:border-[#1E2D52]">
                <div className="text-xs text-slate-500 dark:text-slate-400">Dashboard Views</div>
                <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-[#1F4E79] dark:text-sky-400">
                  {activeData.totals.dashboardViews.toLocaleString('en-IN')}
                </div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {activeData.totals.aiQueries.toLocaleString('en-IN')} AI Analyst queries
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-[#101C3A] border border-slate-200/80 dark:border-[#1E2D52]">
                <div className="text-xs text-slate-500 dark:text-slate-400">Quizzes & Certs Tracked</div>
                <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                  {(activeData.totals.quizCompletions + activeData.totals.certificateVerifications).toLocaleString('en-IN')}
                </div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {activeData.totals.quizCompletions} quizzes · {activeData.totals.certificateVerifications} certs
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/80 dark:bg-[#101C3A] border border-slate-200/80 dark:border-[#1E2D52]">
                <div className="text-xs text-slate-500 dark:text-slate-400">Firestore Stored Records</div>
                <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                  {(
                    activeData.dbCounts.users +
                    activeData.dbCounts.assessments +
                    activeData.dbCounts.certificates +
                    activeData.dbCounts.mentorFeedbacks
                  ).toLocaleString('en-IN')}
                </div>
                <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  {activeData.dbCounts.users} users · {activeData.dbCounts.assessments} quizzes · {activeData.dbCounts.certificates} certs
                </div>
              </div>
            </div>

            {/* Daily Traffic Breakdown */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Daily Traffic Breakdown ({dataMode === 'demo' ? 'Simulated 7 Days' : 'Live Firestore'})
                </h4>
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  Updated {new Date(activeData.fetchedAt).toLocaleTimeString()}
                </span>
              </div>

              {days.length === 0 ? (
                <div className="p-6 rounded-2xl border border-dashed border-slate-200 dark:border-[#1E2D52] text-center space-y-2 text-xs text-slate-500 dark:text-slate-400">
                  <p>
                    No live traffic documents recorded yet today. Browse the app or click Refresh to see today&apos;s session counter appear.
                  </p>
                  <button
                    onClick={() => setDataMode('demo')}
                    className="px-3.5 py-1.5 rounded-lg bg-[#F28C28]/15 text-[#B85D00] dark:text-[#FFB35C] font-bold cursor-pointer"
                  >
                    Preview Sample 7-Day Traffic
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto border border-slate-200/80 dark:border-[#1E2D52] rounded-2xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-[#1E2D52] bg-slate-50/70 dark:bg-[#0B1530] text-slate-500 dark:text-slate-400 font-semibold">
                        <th className="py-2.5 px-4">Date (UTC)</th>
                        <th className="py-2.5 px-4 w-48">Session Volume</th>
                        <th className="py-2.5 px-4 text-right">Visits</th>
                        <th className="py-2.5 px-4 text-right">Dashboard</th>
                        <th className="py-2.5 px-4 text-right">AI Queries</th>
                        <th className="py-2.5 px-4 text-right">Quizzes</th>
                        <th className="py-2.5 px-4 text-right">Certs</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-[#1E2D52]">
                      {days.map((day) => {
                        const pct = Math.max(6, Math.round((day.visits / maxVisits) * 100));
                        return (
                          <tr key={day.date} className="hover:bg-slate-50/60 dark:hover:bg-[#132145]">
                            <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                              {day.date}
                            </td>
                            <td className="py-2.5 px-4">
                              <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full ${
                                    dataMode === 'demo' ? 'bg-[#F28C28]' : 'bg-[#1F4E79] dark:bg-sky-500'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-slate-900 dark:text-white">
                              {day.visits}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                              {day.dashboardViews}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                              {day.aiQueries}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                              {day.quizCompletions}
                            </td>
                            <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">
                              {day.certificateVerifications}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};
